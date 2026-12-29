'use client'

/**
 * hooks/useLobby.ts
 * ─────────────────────────────────────────────────────────
 * Manages the entire Custom Room lobby lifecycle via Firebase RTDB:
 *   • Creates / finds the room node at rooms/{roomCode}
 *   • Tracks both players via rooms/{roomCode}/players/{uid}
 *   • Uses .info/connected + onDisconnect for automatic presence
 *   • Host syncs settings to rooms/{roomCode}/metadata
 *   • Guest listens to metadata for live setting updates
 *   • When both are ready, host generates + saves the shared puzzle
 *     seed to rooms/{roomCode}/state/seed, sets status = 'playing';
 *     both players listen to status and navigate to the PvP page
 */

import { useCallback, useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/components/auth-provider'
import { db } from '@/lib/firebase'
import {
  ref,
  get,
  update,
  onValue,
  onDisconnect,
  runTransaction,
  serverTimestamp,
} from 'firebase/database'
import { firestore } from '@/lib/firebase'
import { doc, getDoc } from 'firebase/firestore'
import { PLAYER_TAGS, getTagTier } from '@/lib/tags-config'

import { roundSeed } from '@/lib/round-seed'
// ─────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────

export interface PlayerInfo {
  userId: string
  displayName: string
  avatarInitial: string
  photoURL?: string | null
  equippedTags?: { id: string, tier: number }[]
  isReady: boolean
}

/** Shape of a player node in RTDB */
interface PlayerNode {
  displayName: string
  photoURL?: string | null
  equippedTags?: { id: string, tier: number }[]
  isHost: boolean
  isReady: boolean
  online: boolean
}

/** Shape of the metadata node in RTDB */
interface MetadataNode {
  hostId: string
  status: 'waiting' | 'playing' | 'finished' | 'draw'
  gameType: string
  difficulty: 'Easy' | 'Medium' | 'Hard' | 'Extreme'
  timeLimit: number
  selectedGames: string[]
  format: string
  createdAt: object | number
}

export interface LobbyState {
  isLoading: boolean
  error: string | null
  matchId: string | null
  roomCode: string
  isHost: boolean
  host: PlayerInfo | null
  guest: PlayerInfo | null
  myReadyState: boolean
  timeLimit: number
  setTimeLimit: (limit: number) => void
  difficulty: 'Easy' | 'Medium' | 'Hard' | 'Extreme'
  setDifficulty: (diff: 'Easy' | 'Medium' | 'Hard' | 'Extreme') => void
  selectedGames: string[]
  setSelectedGames: (games: string[]) => void
  format: string
  setFormat: (format: string) => void
  toggleReady: () => Promise<void>
  startMatch: () => Promise<void>
}

// ─────────────────────────────────────────────────────────
// Hook
// ─────────────────────────────────────────────────────────

export function useLobby(roomCode: string): LobbyState {
  const { user, isLoading: isAuthLoading } = useAuth()
  const router = useRouter()

  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [matchId, setMatchId] = useState<string | null>(null)
  const [isHost, setIsHost] = useState(false)
  const [host, setHost] = useState<PlayerInfo | null>(null)
  const [guest, setGuest] = useState<PlayerInfo | null>(null)
  const [myReadyState, setMyReadyState] = useState(false)
  const [timeLimit, setTimeLimitState] = useState(600)
  const [difficulty, setDifficultyState] = useState<'Easy' | 'Medium' | 'Hard' | 'Extreme'>('Medium')
  const [selectedGames, setSelectedGamesState] = useState<string[]>(['sudoku'])
  const [format, setFormatState] = useState('Best of 1')

  // Stable refs so closures don't go stale
  const isHostRef = useRef(false)
  const myReadyRef = useRef(false)
  const hasStartedRef = useRef(false)
  const myDisplayNameRef = useRef('')
  const guestUserIdRef = useRef<string | null>(null)
  const isNavigatingToGameRef = useRef(false)

  const CODE = roomCode.toUpperCase()

  // RTDB path helpers
  const roomRef = () => ref(db, `rooms/${CODE}`)
  const metadataRef = () => ref(db, `rooms/${CODE}/metadata`)
  const playerRef = (uid: string) => ref(db, `rooms/${CODE}/players/${uid}`)


  // ── helpers ──────────────────────────────────────────────

  function playerNodeToInfo(uid: string, node: PlayerNode): PlayerInfo {
    return {
      userId: uid,
      displayName: node.displayName || 'Player',
      avatarInitial: (node.displayName || 'P')[0].toUpperCase(),
      photoURL: node.photoURL,
      equippedTags: node.equippedTags || [],
      isReady: node.isReady ?? false,
    }
  }

  // ── 1. Mount: find or create room, set up listeners ─────

  useEffect(() => {
    if (isAuthLoading) return
    if (!user) {
      setIsLoading(false)
      setError('You must be signed in to join a room.')
      return
    }

    if (!/^[A-Z0-9]{6}$/.test(CODE)) {
      setIsLoading(false)
      setError('Room not found.')
      return
    }
    isNavigatingToGameRef.current = false
    let cancelled = false
    // Collect unsubscribe functions for cleanup
    const unsubs: (() => void)[] = []

    setError(null)
    setIsLoading(true)
    let joined = false
    const fail = () => {
      if (cancelled) return
      setError('Could not connect to the room. Check your connection and retry.')
      setIsLoading(false)
    }
    const timeout = setTimeout(fail, 15000)
    async function setup(): Promise<void> {
      if (!user) return

      // Fetch display name from Firebase user profile (denormalize into RTDB)
      const displayName =
        user.displayName ||
        user.email?.split('@')[0] ||
        'Player'
      myDisplayNameRef.current = displayName
      
      let equippedTags: { id: string, tier: number }[] = []
      try {
        const userDocSnap = await getDoc(doc(firestore, 'users', user.uid))
        if (userDocSnap.exists()) {
          const data = userDocSnap.data()
          const rawTags: string[] = data.equippedTags || []
          
          equippedTags = rawTags.map(tagId => {
            const tag = PLAYER_TAGS[tagId]
            const currentValue = tag && tag.conditionType ? (
              (data.stats as Record<string, number>)?.[tag.conditionType] || 
              (data as any)[tag.conditionType] || 0
            ) : 0;
            const currentTier = tag ? getTagTier(tag, currentValue) : 1
            return { id: tagId, tier: currentTier }
          })
        }
      } catch (e) {
        console.error("Failed to fetch equippedTags", e)
      }

      if (cancelled) return
      // a) Check if room already exists
      const metaSnap = await get(metadataRef())
      if (cancelled) return

      let currentIsHost: boolean

      if (!metaSnap.exists()) {
        // b) Host: create the room
        currentIsHost = true

        const created = await runTransaction(roomRef(), room => room?.metadata ? undefined : ({
          metadata: {
            hostId: user.uid,
            status: 'waiting',
            gameType: 'sudoku',
            difficulty: 'Medium',
            timeLimit: 600,
            selectedGames: ['sudoku'],
            format: 'Best of 1',
            createdAt: serverTimestamp(),
          } satisfies MetadataNode,
          players: {
            [user.uid]: {
              displayName,
              photoURL: user.photoURL || null,
              equippedTags,
              isHost: true,
              isReady: false,
              online: true,
            } satisfies PlayerNode,
          },
        }), { applyLocally: false })
        if (!created.committed) {
          if (!cancelled) await setup()
          return
        }
      } else {
        // c) Room exists — check if we're the host or a guest
        const metadata = metaSnap.val() as MetadataNode
        currentIsHost = metadata.hostId === user.uid

        // Initialize local state from existing metadata for BOTH host and guest
        setTimeLimitState(metadata.timeLimit ?? 600)
        setDifficultyState(metadata.difficulty ?? 'Medium')
        setSelectedGamesState(metadata.selectedGames ?? ['sudoku'])
        setFormatState(metadata.format ?? 'Best of 1')

        // If match already started, redirect directly
        if (metadata.status !== 'waiting') {
          isNavigatingToGameRef.current = true
          router.push(`/pvp/${CODE}`)
          return
        }

        // Claim the guest seat and publish our own profile in one atomic write.
        try {
          await update(roomRef(), {
            ...(currentIsHost ? {} : { guestId: user.uid }),
            ['players/' + user.uid]: {
              displayName, photoURL: user.photoURL || null, equippedTags,
              isHost: currentIsHost, isReady: false, online: true, disconnectedAt: null,
            },
          })
        } catch (cause) {
          if (currentIsHost || (cause as { code?: string }).code !== 'PERMISSION_DENIED') throw cause
          if (!cancelled) {
            clearTimeout(timeout)
            setError('This room already has two players.')
            setIsLoading(false)
          }
          return
        }
      }

      if (cancelled) return
      joined = true
      isHostRef.current = currentIsHost
      setIsHost(currentIsHost)
      setMatchId(CODE)

      // d) Set up onDisconnect for presence
      const myRef = playerRef(user.uid)
      const disconnect = onDisconnect(myRef)
      unsubs.push(onValue(ref(db, '.info/connected'), snap => {
        if (snap.val() !== true) return
        void disconnect.update({ online: false, isReady: false, disconnectedAt: serverTimestamp() })
          .then(() => {
            if (!cancelled) return update(myRef, { online: true, disconnectedAt: null })
          }).catch(fail)
      }, fail))

      // Keep a complete snapshot for match start and ignore abandoned seats.
      const playersUnsub = onValue(roomRef(), (snap) => {
        if (!snap.exists()) return
        const { players = {}, guestId } = snap.val() as { players?: Record<string, PlayerNode>; guestId?: string }

        guestUserIdRef.current = null
        myReadyRef.current = players[user.uid]?.isReady ?? false
        setMyReadyState(myReadyRef.current)
        let foundHost: PlayerInfo | null = null
        let foundGuest: PlayerInfo | null = null

        for (const [uid, node] of Object.entries(players)) {
          if (node.isHost) {
            foundHost = playerNodeToInfo(uid, node)
          } else if (uid === guestId) {
            foundGuest = playerNodeToInfo(uid, node)
            guestUserIdRef.current = uid
          }
        }

        setHost(foundHost)
        setGuest(foundGuest)
      }, fail)
      unsubs.push(playersUnsub)

      // g) Listen to metadata/ for settings sync (Guest reads host's changes)
      const metaUnsub = onValue(metadataRef(), (snap) => {
        if (!snap.exists()) return
        const meta = snap.val() as MetadataNode

        // If status changed to 'playing', navigate to PvP
        if (meta.status === 'playing') {
          isNavigatingToGameRef.current = true
          router.push(`/pvp/${CODE}`)
          return
        }

        // Guest reads host settings; host already has local state
        if (!isHostRef.current) {
          setTimeLimitState(meta.timeLimit ?? 600)
          setDifficultyState(meta.difficulty ?? 'Medium')
          setSelectedGamesState(meta.selectedGames ?? ['sudoku'])
          setFormatState(meta.format ?? 'Best of 1')
        }
      }, fail)
      unsubs.push(metaUnsub)
      clearTimeout(timeout)
      setError(null)
      setIsLoading(false)
    }

    void setup().catch(fail)
    return () => {
      cancelled = true
      clearTimeout(timeout)
      unsubs.forEach(fn => fn())
      if (joined && user && !isNavigatingToGameRef.current) {
        const own = playerRef(user.uid)
        void onDisconnect(own).cancel().catch(console.error)
        void update(roomRef(), {
          ['players/' + user.uid]: null,
          ...(!isHostRef.current ? { guestId: null } : {}),
        }).catch(console.error)
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.uid, user?.displayName, user?.photoURL, CODE, isAuthLoading])

  // ── 2. toggleReady ───────────────────────────────────────

  const toggleReady = useCallback(async () => {
    if (!user) return
    const newReady = !myReadyRef.current
    myReadyRef.current = newReady
    setMyReadyState(newReady)
    await update(playerRef(user.uid), { isReady: newReady }).catch(() => setError('Room update failed. Please reconnect.'))
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.uid, CODE])

  // ── 3. Host setting setters ──────────────────────────────

  const setTimeLimit = useCallback(async (limit: number) => {
    if (!isHostRef.current) return
    setTimeLimitState(limit)
    await update(metadataRef(), { timeLimit: limit }).catch(() => setError('Room update failed. Please reconnect.'))
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [CODE])

  const setDifficulty = useCallback(async (diff: 'Easy' | 'Medium' | 'Hard' | 'Extreme') => {
    if (!isHostRef.current) return
    setDifficultyState(diff)
    await update(metadataRef(), { difficulty: diff }).catch(() => setError('Room update failed. Please reconnect.'))
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [CODE])

  const setSelectedGames = useCallback(async (games: string[]) => {
    if (!isHostRef.current) return
    setSelectedGamesState(games)
    await update(metadataRef(), { selectedGames: games }).catch(() => setError('Room update failed. Please reconnect.'))
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [CODE])

  const setFormat = useCallback(async (newFormat: string) => {
    if (!isHostRef.current) return
    setFormatState(newFormat)
    await update(metadataRef(), { format: newFormat }).catch(() => setError('Room update failed. Please reconnect.'))
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [CODE])

  // ── 4. startMatch — called by the host ───────────────────

  async function startMatch() {
    if (!isHostRef.current || hasStartedRef.current || !user || !selectedGames.length || !host?.isReady || !guest?.isReady) return
    hasStartedRef.current = true

    // Generate Best of N sequence
    const n = parseInt(format.replace(/\D/g, '')) || 1
    const m = selectedGames.length
    let gamesSequence: string[] = []

    if (n === m) {
      gamesSequence = [...selectedGames].sort(() => Math.random() - 0.5)
    } else if (n < m) {
      gamesSequence = [...selectedGames].sort(() => Math.random() - 0.5).slice(0, n)
    } else {
      for (let i = 0; i < n; i++) {
        gamesSequence.push(selectedGames[Math.floor(Math.random() * m)])
      }
    }

    try {
      const board_state = roundSeed(gamesSequence[0], difficulty, timeLimit)
      // Initialize round_scores for series tracking
      const round_scores: Record<string, any> = {
        format: n,
        currentRound: 1,
        gamesSequence,
        selectedGames,
        scores: {
          [user.uid]: 0,
          ...(guestUserIdRef.current ? { [guestUserIdRef.current]: 0 } : {}),
        },
        readyForNext: {
          [user.uid]: false,
          ...(guestUserIdRef.current ? { [guestUserIdRef.current]: false } : {}),
        },
        rematch: {},
      }

      const started = await runTransaction(roomRef(), current => {
        if (!current || current.metadata?.status !== 'waiting' || current.metadata.hostId !== user.uid) return
        const ids = [current.metadata.hostId, current.guestId]
        if (ids.length !== 2 || !ids.includes(guest.userId) || !ids.every(id => current.players[id]?.online && current.players[id].isReady)) return
        return {
          ...current,
          players: Object.fromEntries(ids.map(id => [id, current.players[id]])),
          state: { seed: board_state, startedAt: serverTimestamp(), roundScores: round_scores },
          metadata: { ...current.metadata, status: 'playing', gameType: board_state.gameType, difficulty, timeLimit },
        }
      }, { applyLocally: false })
      if (!started.committed) hasStartedRef.current = false
    } catch {
      hasStartedRef.current = false
      setError('Could not start this match. Please reconnect and try again.')
    }
  }

  return {
    isLoading,
    error,
    matchId,
    roomCode: CODE,
    isHost,
    host,
    guest,
    myReadyState,
    timeLimit,
    setTimeLimit,
    difficulty,
    setDifficulty,
    selectedGames,
    setSelectedGames,
    format,
    setFormat,
    toggleReady,
    startMatch,
  }
}
