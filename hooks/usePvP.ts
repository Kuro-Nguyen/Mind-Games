'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { onDisconnect, onValue, ref, runTransaction, serverTimestamp, update } from 'firebase/database'
import { db } from '@/lib/firebase'
import { advanceRound, clockAt, opponentOf, RECONNECT_MS, resultFor, settleRound } from '@/lib/pvp'
import type { MatchRoom, RoundEnd } from '@/lib/pvp'
import { initialMistakes } from '@/lib/game-session'
import { roundSeed } from '@/lib/round-seed'
import { saveResult } from '@/lib/services/save-result'

type Actions = {
  win: () => Promise<void>
  signal: (event: string | null) => Promise<void>
  ready: (key: 'readyForNext' | 'wantsRematch') => Promise<void>
}

export function usePvP<T>(matchId: string | undefined, uid: string | undefined, waiting: boolean,
  setBoard: (value: T) => void, mistakes: { current: number | undefined }) {
  const router = useRouter()
  const [room, setRoom] = useState<MatchRoom | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [now, setNow] = useState(0)
  const [connected, setConnected] = useState(false)
  const actions = useRef<Actions | null>(null)
  const code = matchId?.toUpperCase()

  useEffect(() => {
    if (!code || waiting || !uid) return
    if (!/^[A-Z0-9]{6}$/.test(code)) {
      setError('Room not found.')
      return
    }
    const path = ref(db, 'rooms/' + code)
    const player = ref(db, 'rooms/' + code + '/players/' + uid)
    let disposed = false
    let offset = 0
    let online = false
    let current: MatchRoom | undefined
    let key = ''
    let moving = false
    let transition = false
    let presenceSet = false
    const recorded = new Set<string>()
    const stamp = () => Date.now() + offset
    const fail = () => {
      if (!disposed) setError('Could not sync the match. Check your connection and retry.')
    }
    const timeout = setTimeout(fail, 15000)
    function valid(value: MatchRoom | null, prev: MatchRoom): value is MatchRoom {
      return !!value?.state?.roundScores && value.state.startedAt === prev.state.startedAt &&
        value.state.roundScores.currentRound === prev.state.roundScores.currentRound
    }

    async function finish(reason: RoundEnd['reason']) {
      const snapshot = current
      if (!snapshot || !online || disposed || moving || transition) return
      const round = snapshot.state.roundScores.currentRound
      if (!settleRound(snapshot, round, uid!, reason, stamp())) return
      transition = true
      try {
        await runTransaction(path, (value: MatchRoom | null) => {
          if (!online || disposed || !valid(value, snapshot)) return
          return settleRound(value, round, uid!, reason, stamp())
        }, { applyLocally: false })
      } catch { fail() } finally { transition = false }
    }

    async function proceed(snapshot: MatchRoom, replay: boolean) {
      if (transition || moving || disposed || !online) return
      transition = true
      try {
        const round = snapshot.state.roundScores.currentRound
        const seed = replay ? null : roundSeed(snapshot.state.roundScores.gamesSequence[round],
          snapshot.metadata.difficulty, snapshot.metadata.timeLimit)
        await runTransaction(path, (value: MatchRoom | null) => {
          if (!online || disposed || !valid(value, snapshot) || value.metadata.hostId !== uid) return
          if (seed) return advanceRound(value, round, seed, stamp())
          const ids = Object.keys(value.state.roundScores.scores)
          if (!['finished', 'draw'].includes(value.metadata.status) || ids.length !== 2 ||
              !ids.every(id => value.players[id]?.wantsRematch && value.players[id].online)) return
          const players = { ...value.players }
          for (const id of ids) players[id] = { ...players[id], isReady: false, wantsRematch: false, readyForNext: false, event: null }
          return { ...value, state: null, players, metadata: { ...value.metadata, status: 'waiting' } }
        }, { applyLocally: false })
      } catch { fail() } finally { transition = false }
    }

    // Use a shared deadline, including after a suspended tab or a late reload.
    function tick() {
      if (disposed || moving || !current) return
      const time = stamp()
      setNow(time)
      if (!online || transition) return
      const mine = current.players[uid!]
      const rival = current.players[opponentOf(current, uid!)!]
      if (!mine?.online || !rival) return
      const host = current.metadata.hostId === uid
      if (current.metadata.status !== 'playing') {
        if (host && mine.wantsRematch && rival.wantsRematch && rival.online) void proceed(current, true)
        return
      }
      if (!rival.online && rival.disconnectedAt && time >= rival.disconnectedAt + RECONNECT_MS) {
        void finish('disconnect')
      } else if (current.state.result) {
        if (host && mine.readyForNext && rival.readyForNext && rival.online) void proceed(current, false)
      } else if (clockAt(current.state, time).secondsLeft === 0) {
        void finish('timeout')
      }
    }

    // Queue the disconnect action first. Do not write a player node for a spectator.
    async function bindPresence() {
      if (!current || !online || presenceSet || disposed || moving) return
      presenceSet = true
      try {
        await onDisconnect(player).update({ online: false, disconnectedAt: serverTimestamp() })
        if (!disposed && !moving && online) await update(player, { online: true, disconnectedAt: null })
      } catch { presenceSet = false; fail() }
    }
    async function change(patch: Record<string, unknown>) {
      if (!current || disposed || moving || !online) return
      try { await update(player, patch) } catch { fail() }
    }
    actions.current = {
      win: () => finish('solved'),
      ready: flag => change({ [flag]: !current?.players[uid]?.[flag] }),
      signal: event => change({ event }),
    }
    const stopTime = onValue(ref(db, '.info/serverTimeOffset'), snap => { offset = Number(snap.val()) || 0 }, fail)
    const stopConnection = onValue(ref(db, '.info/connected'), snap => {
      online = snap.val() === true
      setConnected(online)
      if (!online) presenceSet = false
      else void bindPresence()
    }, fail)
    const stopRoom = onValue(path, snap => {
      if (disposed || moving) return
      const next = snap.val() as MatchRoom | null
      clearTimeout(timeout)
      if (next?.metadata?.status === 'waiting' && next.players?.[uid]) {
        moving = true
        router.replace('/lobby/' + code)
        return
      }
      if (!next?.state?.seed || !next.state.roundScores?.scores || !next.players?.[uid]) {
        setError('Match unavailable. Open the room invitation again.')
        return
      }
      const opponent = opponentOf(next, uid)
      if (!opponent || !next.players[opponent]) {
        setError('The match needs two players.')
        return
      }
      const { state } = next
      const id = [code, state.startedAt, state.roundScores.currentRound].join('-')
      if (id !== key) {
        key = id
        mistakes.current = clockAt(state, stamp()).countdown !== null ? initialMistakes(state.seed.gameType) : undefined
        setBoard(state.seed as T)
      }
      current = next
      setError(null)
      setRoom(next)
      void bindPresence()
      // Both players recover the same terminal state, even if they missed the final event.
      if (state.result?.winner && !recorded.has(id)) {
        recorded.add(id)
        void saveResult(uid, {
          resultId: 'pvp-' + id, gameId: state.seed.gameType, mode: 'pvp',
          difficulty: next.metadata.difficulty,
          timeSpent: clockAt(state, stamp()).elapsed, isWin: state.result.winner === uid,
          opponent: next.players[opponent].displayName, errorsMade: mistakes.current,
        })
      }
      tick()
    }, fail)
    const timer = setInterval(tick, 500)
    document.addEventListener('visibilitychange', tick)
    return () => {
      disposed = true
      actions.current = null
      clearInterval(timer)
      clearTimeout(timeout)
      document.removeEventListener('visibilitychange', tick)
      stopRoom()
      stopConnection()
      stopTime()
      if (current && online && !moving) {
        void onDisconnect(player).cancel().catch(console.error)
        void update(player, { online: false, disconnectedAt: serverTimestamp() }).catch(console.error)
      }
    }
  }, [code, uid, waiting, router, mistakes, setBoard])

  const submitWin = useCallback(async () => { await actions.current?.win() }, [])
  const setMyEvent = useCallback(async (event: string | null) => { await actions.current?.signal(event) }, [])
  const me = uid && room ? room.players[uid] : null
  const other = uid && room ? opponentOf(room, uid) : undefined
  const rival = other && room ? room.players[other] : null
  const over = !!room && ['finished', 'draw'].includes(room.metadata.status)
  const scores = room?.state.roundScores
  const clock = room ? clockAt(room.state, now) : { countdown: 3, secondsLeft: 600, elapsed: 0 }
  return {
    ...clock, connected,
    error: !uid && !waiting ? 'Sign in to join a match.' : error,
    isLoading: waiting || (!!uid && !room && !error),
    isPlayer1: !!room && room.metadata.hostId === uid,
    myDisplayName: me?.displayName || 'You',
    opponent: rival && other ? {
      userId: other, displayName: rival.displayName || 'Opponent',
      avatarInitial: (rival.displayName || 'O')[0].toUpperCase(), photoURL: rival.photoURL,
    } : null,
    opponentEvent: rival?.event ?? null,
    opponentStatus: rival?.online === false ? 'disconnected' as const :
      room?.state.result ? 'finished' as const : 'solving' as const,
    reconnectSeconds: !over && rival?.online === false && rival.disconnectedAt ?
      Math.max(0, Math.ceil((rival.disconnectedAt + RECONNECT_MS - now) / 1000)) : null,
    roundScores: scores && uid ? {
      ...scores, readyForNext: { [uid]: !!me?.readyForNext }, rematch: { [uid]: !!me?.wantsRematch },
    } : null,
    matchResult: over && uid ? resultFor(room?.state.winnerId, uid) : null,
    roundResult: room?.state.result && uid ? resultFor(room.state.result.winner, uid) : null,
    submitWin, setMyEvent,
    toggleNextRoundReady: () => { void actions.current?.ready('readyForNext') },
    toggleRematch: () => { void actions.current?.ready('wantsRematch') },
  }
}
