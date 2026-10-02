'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { useAuth } from '@/components/auth-provider'
import { useRouter } from 'next/navigation'

// Firebase RTDB imports for PvP
import { db } from '@/lib/firebase'
import {
  ref,
  get,
  set,
  update,
  push,
  onValue,
  onChildAdded,
  onDisconnect,
  off,
  serverTimestamp,
  runTransaction,
  type Unsubscribe,
} from 'firebase/database'

import { recordMatchResult } from '@/lib/services/user-stats'
import { processGameCompletion } from '@/lib/services/achievement-service'
import { generatePuzzle as generateSudoku } from '@/lib/sudoku'
import { generateBoard as generateMinesweeper, DIFFICULTIES as MINESWEEPER_DIFFS } from '@/lib/minesweeper'
import { generatePuzzle as generateShikaku, DIFFICULTIES as SHIKAKU_DIFFS } from '@/lib/shikaku'
import { generateKakuro } from '@/lib/kakuro'
import { generateWaterSort } from '@/lib/watersort'
import { generateQueens } from '@/lib/queens'
import { generatePipes } from '@/lib/pipes'
import { generateBinairo } from '@/lib/binairo'
import { generateBridges } from '@/lib/bridges'
import { generateFutoshiki } from '@/lib/futoshiki'
import { generateLightUp } from '@/lib/light-up'
import { generateShiftMaze } from '@/lib/shift-maze'
import { generateTentsAndTrees } from '@/lib/tents-and-trees'
import { generateGlyphMatchBoard } from '@/lib/glyph-match'

export type OpponentInfo = {
  userId: string
  displayName: string
  avatarInitial: string
  photoURL?: string
}

export type GameResult = 'victory' | 'defeat' | 'draw' | null
export type OpponentStatus = 'solving' | 'finished' | 'disconnected'

export interface PresenceMeta {
  isReadyForNext?: boolean
  wantsRematch?: boolean
}

export interface RoundScores {
  format: number
  gamesSequence: string[]
  currentRound: number
  scores: Record<string, number>
  readyForNext: Record<string, boolean>
  rematch: Record<string, boolean>
  selectedGames?: string[]
}

export interface UseGameEngineOptions<TState> {
  mode: 'solo' | 'pvp'
  gameType: string
  /** Required for PvP — now the roomCode */
  matchId?: string
  /** Required for Solo */
  difficulty?: 'Easy' | 'Medium' | 'Hard' | 'Extreme'
  /** For solo mode auto-save */
  debounceMs?: number
  isSpooky?: boolean
}

export interface UseGameEngineReturn<TState> {
  isLoading: boolean
  error: string | null

  // Shared state
  gameState: TState | null
  updateState: (newState: TState, timeElapsed?: number) => void

  // Solo specific
  sessionId: string | null
  restoredTime: number
  createSession: (state: TState) => Promise<void>
  markComplete: (timeElapsed: number) => Promise<void>

  // PvP specific
  opponent: OpponentInfo | null
  myDisplayName: string
  isPlayer1: boolean
  secondsLeft: number

  matchResult: GameResult
  roundResult: GameResult
  roundScores: RoundScores | null
  countdown: number | null
  opponentStatus: OpponentStatus
  opponentEvent: string | null

  submitWin: () => Promise<void>
  toggleNextRoundReady: () => void
  toggleRematch: () => void
  setMyEvent: (event: string | null) => Promise<void>
}

const DEBOUNCE_MS = 3_000
const PVP_TIME_LIMIT_DEFAULT = 600

/** RTDB event shape pushed to rooms/{roomId}/state/events/{pushId} */
interface GameEvent {
  type: 'round_win' | 'round_draw' | 'forfeit' | 'next_round_start' | 'do_rematch'
  payload: Record<string, any>
  senderId: string
  timestamp: object | number
}

export function useGameEngine<TState>({
  mode,
  gameType,
  matchId,
  difficulty = 'Easy',
  debounceMs = DEBOUNCE_MS,
  isSpooky = false,
}: UseGameEngineOptions<TState>): UseGameEngineReturn<TState> {
  const { user, isLoading: isAuthLoading } = useAuth()
  const router = useRouter()

  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [gameState, setGameState] = useState<TState | null>(null)

  // Solo State
  const [sessionId, setSessionId] = useState<string | null>(null)
  const [restoredTime, setRestoredTime] = useState(0)
  const pendingState = useRef<TState | null>(null)
  const pendingTime = useRef<number>(0)
  const sessionIdRef = useRef<string | null>(null)
  const debounceTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  // PvP State
  const [opponent, setOpponent] = useState<OpponentInfo | null>(null)
  const opponentRef = useRef<OpponentInfo | null>(null)
  const [myDisplayName, setMyDisplayName] = useState('You')
  const [isPlayer1, setIsPlayer1] = useState(false)
  const isPlayer1Ref = useRef(false)
  const [secondsLeft, setSecondsLeft] = useState(PVP_TIME_LIMIT_DEFAULT)

  const [matchResult, setMatchResult] = useState<GameResult>(null)
  const [roundResult, setRoundResult] = useState<GameResult>(null)
  const [roundScores, setRoundScores] = useState<RoundScores | null>(null)

  const [countdown, setCountdown] = useState<number | null>(3)
  const [opponentStatus, setOpponentStatus] = useState<OpponentStatus>('solving')
  const [opponentEvent, setOpponentEvent] = useState<string | null>(null)

  const hasWonRef = useRef(false)
  const matchResultRef = useRef<GameResult>(null)
  const roundResultRef = useRef<GameResult>(null)
  const roundScoresRef = useRef<RoundScores | null>(null)
  const countdownRef = useRef<number | null>(3)
  const roomCodeRef = useRef<string | null>(null)

  // Handlers for state/refs
  function setMatchResultState(result: GameResult) {
    matchResultRef.current = result
    setMatchResult(result)
  }

  function setRoundResultState(result: GameResult) {
    roundResultRef.current = result
    setRoundResult(result)
  }

  function setRoundScoresState(scores: RoundScores | null) {
    roundScoresRef.current = scores
    setRoundScores(scores)
  }

  // ── Countdown Effect ──
  useEffect(() => {
    if (mode === 'pvp' && countdown !== null && countdown > 0) {
      const timer = setTimeout(() => {
        setCountdown((c) => (c ? c - 1 : null))
        countdownRef.current = countdown - 1
      }, 1000)
      return () => clearTimeout(timer)
    } else if (countdown === 0) {
      setCountdown(null)
      countdownRef.current = null
    }
  }, [countdown, mode])

  // ── Match Timer Effect ──
  useEffect(() => {
    if (mode !== 'pvp') return
    if (secondsLeft === Infinity || secondsLeft <= 0) return
    if (countdown !== null) return
    if (matchResult !== null || roundResult !== null) return

    const timerId = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          handleDraw()
          return 0
        }
        return s - 1
      })
    }, 1000)

    return () => clearInterval(timerId)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, countdown, matchResult, roundResult, secondsLeft === Infinity, secondsLeft <= 0])

  // ── PvP Helpers ──
  const awardSelfWin = useCallback(async () => {
    if (!user || mode !== 'pvp' || !matchId) return
    if (hasWonRef.current || matchResultRef.current !== null || roundResultRef.current !== null) return

    const currentRound = roundScoresRef.current?.currentRound || 1

    // Use a transaction to safely claim the win for this round
    const claimRef = ref(db, `rooms/${matchId}/state/claimedRounds/${currentRound}`)
    const result = await runTransaction(claimRef, (currentData) => {
      if (currentData === null) {
        return user.uid // Claim it!
      }
      return // Abort if someone else already claimed it
    })

    if (!result.committed) {
      // Someone else claimed it first, we didn't win. We'll receive their round_win event shortly.
      return
    }

    hasWonRef.current = true

    const scoresObj = roundScoresRef.current?.scores || {}
    const currentScore = (scoresObj[user.uid] || 0) + 1
    const formatN = roundScoresRef.current?.format || 1
    const requiredToWin = Math.floor(formatN / 2) + 1
    const isMatchWin = currentScore >= requiredToWin

    setRoundResultState('victory')
    if (isMatchWin) {
      setMatchResultState('victory')
    }

    // Push event to RTDB
    const eventsRef = ref(db, `rooms/${matchId}/state/events`)
    await push(eventsRef, {
      type: 'round_win',
      payload: { winnerId: user.uid, isMatchWin },
      senderId: user.uid,
      timestamp: serverTimestamp(),
    } satisfies GameEvent)

    const newScores = { ...scoresObj, [user.uid]: currentScore }
    const newRoundScores = { ...roundScoresRef.current, scores: newScores } as RoundScores
    setRoundScoresState(newRoundScores)

    // Update RTDB state
    const updates: Record<string, any> = {
      [`rooms/${matchId}/state/roundScores/scores/${user.uid}`]: currentScore,
    }
    if (isMatchWin) {
      updates[`rooms/${matchId}/metadata/status`] = 'finished'
      updates[`rooms/${matchId}/state/winnerId`] = user.uid
      updates[`rooms/${matchId}/state/finishedAt`] = serverTimestamp()
    }
    await update(ref(db), updates)
    
    // Record self win
    const currentRoundIdx = roundScoresRef.current?.currentRound || 0
    const currentGameType = roundScoresRef.current?.gamesSequence?.[currentRoundIdx] || gameType
    void recordMatchResult(user.uid, {
      gameId: currentGameType,
      mode: 'pvp',
      difficulty: difficulty || 'Medium',
      timeSpent: 60, // Mock time for PvP
      isWin: true,
      opponent: opponentRef.current?.displayName || 'Opponent'
    })

    // --- ADD THIS BLOCK: Evaluate achievements & tags ---
    processGameCompletion({
      userId: user.uid,
      gameId: currentGameType,
      mode: 'pvp',
      difficulty: difficulty || 'Medium',
      isWin: true,
      timeElapsed: 60,
      errorsMade: 0,
      isSpooky,
    }).then((res) => {
      if (res && res.newlyUnlockedTags?.length > 0) {
        window.dispatchEvent(
          new CustomEvent('achievements-unlocked', { detail: res.newlyUnlockedTags })
        )
      }
    }).catch(console.error)
    // --------------------------------------------------
    
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [matchId, user?.uid, mode, gameType, difficulty])

  async function handleDraw() {
    if (matchResultRef.current !== null || roundResultRef.current !== null || mode !== 'pvp' || !matchId) return

    setRoundResultState('draw')

    const currentRound = roundScoresRef.current?.currentRound || 0
    const formatN = roundScoresRef.current?.format || 1
    const isMatchDraw = currentRound >= formatN

    let matchWinner: string | 'draw' | null = null

    if (isMatchDraw) {
      const scores = roundScoresRef.current?.scores || {}
      const myScore = scores[user?.uid || ''] || 0
      const oppId = Object.keys(scores).find(id => id !== user?.uid)
      const oppScore = oppId ? (scores[oppId] || 0) : 0

      if (myScore > oppScore) {
        matchWinner = user?.uid || null
        setMatchResultState('victory')
      } else if (myScore < oppScore) {
        matchWinner = oppId || null
        setMatchResultState('defeat')
      } else {
        matchWinner = 'draw'
        setMatchResultState('draw')
      }
    }

    // Push event to RTDB
    const eventsRef = ref(db, `rooms/${matchId}/state/events`)
    await push(eventsRef, {
      type: 'round_draw',
      payload: { matchWinner },
      senderId: user?.uid || '',
      timestamp: serverTimestamp(),
    } satisfies GameEvent)

    // Only host updates RTDB status for draw/match over
    if (isPlayer1Ref.current) {
      if (isMatchDraw) {
        await update(ref(db), {
          [`rooms/${matchId}/metadata/status`]: matchWinner === 'draw' ? 'draw' : 'finished',
          [`rooms/${matchId}/state/finishedAt`]: serverTimestamp(),
          ...(matchWinner && matchWinner !== 'draw' ? { [`rooms/${matchId}/state/winnerId`]: matchWinner } : {})
        })
      }
    }
  }

  // ── Solo Initialization ──
  useEffect(() => {
    if (mode !== 'solo') return
    if (isAuthLoading) return // Wait for auth to resolve completely

    if (!user) {
      setIsLoading(false)
      return
    }

    let cancelled = false
      ; (async () => {
        const sessionsRef = ref(db, `users/${user.uid}/solo_sessions`)
        const snap = await get(sessionsRef)

        if (cancelled) return

        if (snap.exists()) {
          const sessions = snap.val() as Record<string, any>
          let latestSessionId: string | null = null
          let latestSession: any = null

          for (const [sid, session] of Object.entries(sessions)) {
            if (
              session.gameType === gameType &&
              session.difficulty === difficulty &&
              !session.isCompleted &&
              !!session.isSpooky === !!isSpooky
            ) {
              if (!latestSession || session.updatedAt > latestSession.updatedAt) {
                latestSessionId = sid
                latestSession = session
              }
            }
          }

          if (latestSession) {
            // Prevent loading corrupted saves caused by previous State Bleeds
            if (latestSession.currentState?.gameType && latestSession.currentState.gameType !== gameType) {
              console.warn("Ignored corrupted save state");
            } else {
              setSessionId(latestSessionId)
              sessionIdRef.current = latestSessionId
              setGameState(latestSession.currentState as TState | null)
              setRestoredTime(latestSession.timeElapsed ?? 0)
            }
          }
        }
        setIsLoading(false)
      })()

    return () => {
      cancelled = true
    }
  }, [mode, user, isAuthLoading, gameType, difficulty])

  // ── PvP Initialization (Firebase RTDB) ──
  useEffect(() => {
    if (mode !== 'pvp' || !matchId) return
    if (isAuthLoading) return // Wait for auth to resolve completely
    
    if (!user) return

    let cancelled = false
    const unsubs: (() => void)[] = []

    // Track which event push keys we've already processed
    const processedEventKeys = new Set<string>()

    async function loadAndSubscribe() {
      if (!user || !matchId) return

      roomCodeRef.current = matchId

      // a) Read room metadata
      const metaSnap = await get(ref(db, `rooms/${matchId}/metadata`))
      if (!metaSnap.exists()) {
        if (!cancelled) {
          setError('Room not found. It may have expired or been deleted.')
          setIsLoading(false)
        }
        return
      }

      const metadata = metaSnap.val()

      // b) Read game seed
      const seedSnap = await get(ref(db, `rooms/${matchId}/state/seed`))
      const boardState = seedSnap.val() as (TState & { timeLimit?: number }) | null

      if (!boardState) {
        if (!cancelled) {
          setError('Game data missing. The host may not have started the match yet.')
          setIsLoading(false)
        }
        return
      }

      if (cancelled) return

      // c) Determine host/guest
      const myIsPlayer1 = metadata.hostId === user.uid
      setIsPlayer1(myIsPlayer1)
      isPlayer1Ref.current = myIsPlayer1

      setGameState(boardState)

      // d) Read round scores
      const scoresSnap = await get(ref(db, `rooms/${matchId}/state/roundScores`))
      if (scoresSnap.exists()) {
        setRoundScoresState(scoresSnap.val() as RoundScores)
      }

      // e) Check if match is already over
      if (metadata.status === 'finished') {
        const winnerSnap = await get(ref(db, `rooms/${matchId}/state/winnerId`))
        const winnerId = winnerSnap.val()
        setMatchResultState(winnerId === user.uid ? 'victory' : 'defeat')
      } else if (metadata.status === 'draw') {
        setMatchResultState('draw')
      }

      // f) Read opponent info from players/ node
      const playersSnap = await get(ref(db, `rooms/${matchId}/players`))
      if (playersSnap.exists()) {
        const players = playersSnap.val() as Record<string, any>
        for (const [uid, node] of Object.entries(players)) {
          if (uid === user.uid) {
            // My info
            setMyDisplayName(node.displayName || user.email?.split('@')[0] || 'You')
          } else {
            // Opponent info
            const name = node.displayName || 'Opponent'
            const oppInfo = {
              userId: uid,
              displayName: name,
              avatarInitial: name[0].toUpperCase(),
              photoURL: node.photoURL,
            }
            setOpponent(oppInfo)
            opponentRef.current = oppInfo
          }
        }
      }

      // g) Compute time remaining from startedAt
      const startedAtSnap = await get(ref(db, `rooms/${matchId}/state/startedAt`))
      const startedAt = startedAtSnap.val() as number | null
      if (startedAt) {
        const matchTimeLimit = boardState.timeLimit ?? PVP_TIME_LIMIT_DEFAULT
        // 3 seconds countdown offset
        const elapsedSecs = Math.max(0, Math.floor((Date.now() - startedAt) / 1000) - 3)
        const remaining = matchTimeLimit === 0 ? Infinity : Math.max(0, matchTimeLimit - elapsedSecs)
        setSecondsLeft(remaining)
      }

      if (cancelled) return
      setIsLoading(false)

      // ── h) Set up onDisconnect for in-game presence ──
      const myPlayerRef = ref(db, `rooms/${matchId}/players/${user.uid}`)
      update(myPlayerRef, { online: true })
      onDisconnect(myPlayerRef).update({ online: false })

      // Re-assert on reconnect
      const connectedRef = ref(db, '.info/connected')
      onValue(connectedRef, (snap) => {
        if (snap.val() === true) {
          update(myPlayerRef, { online: true })
          onDisconnect(myPlayerRef).update({ online: false })
        }
      })
      unsubs.push(() => off(connectedRef))

      // ── i) Listen for opponent disconnect ──
      const playersRefPath = ref(db, `rooms/${matchId}/players`)
      onValue(playersRefPath, (snap) => {
        if (!snap.exists()) return
        const players = snap.val() as Record<string, any>

        for (const [uid, node] of Object.entries(players)) {
          if (uid !== user.uid) {
            if (node.online === false && matchResultRef.current === null) {
              setOpponentStatus('disconnected')
              // Push forfeit event
              const eventsRefPath = ref(db, `rooms/${matchId}/state/events`)
              push(eventsRefPath, {
                type: 'forfeit',
                payload: { forfeiterId: uid },
                senderId: user.uid,
                timestamp: serverTimestamp(),
              } satisfies GameEvent)
              setMatchResultState('victory')
            }

            // Check readyForNext and wantsRematch
            if (node.readyForNext && myIsPlayer1) {
              // Check if we're also ready
              const myNode = players[user.uid]
              if (myNode?.readyForNext && roundResultRef.current !== null && matchResultRef.current === null) {
                startNextRound()
              }
            }

            if (node.wantsRematch && myIsPlayer1) {
              const myNode = players[user.uid]
              if (myNode?.wantsRematch && matchResultRef.current !== null) {
                // Both want rematch — atomically update state, push event and redirect
                const updates: Record<string, any> = {
                  [`rooms/${matchId}/metadata/status`]: 'waiting',
                  [`rooms/${matchId}/state`]: null, // Wipe all stale match state!
                  [`rooms/${matchId}/players/${user.uid}/wantsRematch`]: false,
                  [`rooms/${matchId}/players/${user.uid}/readyForNext`]: false,
                  [`rooms/${matchId}/players/${user.uid}/isReady`]: false,
                  [`rooms/${matchId}/players/${uid}/wantsRematch`]: false,
                  [`rooms/${matchId}/players/${uid}/readyForNext`]: false,
                  [`rooms/${matchId}/players/${uid}/isReady`]: false,
                }
                update(ref(db), updates).then(() => {
                  const eventsRefPath = ref(db, `rooms/${matchId}/state/events`)
                  push(eventsRefPath, {
                    type: 'do_rematch',
                    payload: {},
                    senderId: user.uid,
                    timestamp: serverTimestamp(),
                  } satisfies GameEvent)
                  router.push(`/lobby/${matchId}`)
                })
              }
            }

            // Sync opponent event
            if (node.event !== undefined) {
              setOpponentEvent(node.event)
            } else {
              setOpponentEvent(null)
            }
          }
        }
      })
      unsubs.push(() => off(playersRefPath))

      // ── j) Listen for game events via onChildAdded ──
      const eventsRefPath = ref(db, `rooms/${matchId}/state/events`)
      // Mark any existing events as processed so we only react to new ones
      const existingEventsSnap = await get(eventsRefPath)
      if (existingEventsSnap.exists()) {
        const existingEvents = existingEventsSnap.val() as Record<string, GameEvent>
        for (const key of Object.keys(existingEvents)) {
          processedEventKeys.add(key)
        }
      }

      onChildAdded(eventsRefPath, (snap) => {
        const key = snap.key
        if (!key || processedEventKeys.has(key)) return
        processedEventKeys.add(key)

        const event = snap.val() as GameEvent
        // Ignore events we sent ourselves
        if (event.senderId === user.uid) return

        switch (event.type) {
          case 'round_win': {
            if (event.payload.winnerId !== user.uid && matchResultRef.current === null) {
              setOpponentStatus('finished')
              setRoundResultState('defeat')
              if (event.payload.isMatchWin) {
                setMatchResultState('defeat')
              }
              // Sync local score state
              if (roundScoresRef.current) {
                const newScores = {
                  ...roundScoresRef.current.scores,
                  [event.payload.winnerId]: (roundScoresRef.current.scores[event.payload.winnerId] || 0) + 1,
                }
                setRoundScoresState({ ...roundScoresRef.current, scores: newScores })
              }
              
              // Record self loss
              const currentRoundIdx = roundScoresRef.current?.currentRound || 0
              const currentGameType = roundScoresRef.current?.gamesSequence?.[currentRoundIdx] || gameType
              void recordMatchResult(user.uid, {
                gameId: currentGameType,
                mode: 'pvp',
                difficulty: difficulty || 'Medium',
                timeSpent: 60, // Mock time
                isWin: false,
                opponent: opponentRef.current?.displayName || 'Opponent'
              })

              // --- ADD THIS BLOCK: Reset Streaks ---
              processGameCompletion({
                userId: user.uid,
                gameId: currentGameType,
                mode: 'pvp',
                difficulty: difficulty || 'Medium',
                isWin: false,
                isSpooky,
              }).catch(console.error)
              // -------------------------------------
            }
            break
          }
          case 'round_draw': {
            if (matchResultRef.current === null) {
              setRoundResultState('draw')
              if (event.payload.matchWinner) {
                if (event.payload.matchWinner === user.uid) {
                  setMatchResultState('victory')
                } else if (event.payload.matchWinner === 'draw') {
                  setMatchResultState('draw')
                } else {
                  setMatchResultState('defeat')
                }
              }
            }
            break
          }
          case 'next_round_start': {
            setRoundResultState(null)
            setOpponentStatus('solving')
            setGameState(event.payload.boardState as TState)
            hasWonRef.current = false

            if (roundScoresRef.current) {
              setRoundScoresState({
                ...roundScoresRef.current,
                currentRound: event.payload.newCurrentRound,
                readyForNext: {},
              })
            }

            const limit = event.payload.boardState?.timeLimit ?? PVP_TIME_LIMIT_DEFAULT
            setSecondsLeft(limit === 0 ? Infinity : limit)
            setCountdown(3)
            countdownRef.current = 3
            break
          }
          case 'forfeit': {
            if (event.payload.forfeiterId !== user.uid && matchResultRef.current === null) {
              setOpponentStatus('disconnected')
              setMatchResultState('victory')
            }
            break
          }
          case 'do_rematch': {
            if (roomCodeRef.current) {
              router.push(`/lobby/${roomCodeRef.current}`)
            }
            break
          }
        }
      })
      unsubs.push(() => off(eventsRefPath))
    }

    loadAndSubscribe()

    return () => {
      cancelled = true
      unsubs.forEach((fn) => fn())
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.uid, matchId, mode, isAuthLoading])

  // ── Flush Solo on unmount ──
  useEffect(() => {
    if (mode !== 'solo') return
    return () => {
      if (debounceTimer.current) clearTimeout(debounceTimer.current)
      if (user && sessionIdRef.current && pendingState.current) {
        const sessionRef = ref(db, `users/${user.uid}/solo_sessions/${sessionIdRef.current}`)
        void update(sessionRef, {
          currentState: JSON.parse(JSON.stringify(pendingState.current)),
          timeElapsed: pendingTime.current,
          updatedAt: serverTimestamp(),
        })
      }
    }
  }, [mode, user])

  // ── Host logic for next round ──
  async function startNextRound() {
    if (!roundScoresRef.current || !matchId || !user) return
    const nextRoundIndex = roundScoresRef.current.currentRound

    const formatN = roundScoresRef.current.format || 1
    const requiredToWin = Math.floor(formatN / 2) + 1

    const scores = roundScoresRef.current.scores
    const myScore = scores[user.uid] || 0
    const oppId = Object.keys(scores).find(id => id !== user.uid)
    const oppScore = oppId ? (scores[oppId] || 0) : 0

    const hasWinner = myScore >= requiredToWin || oppScore >= requiredToWin
    const matchWinner = myScore > oppScore ? user.uid : (myScore < oppScore && oppId ? oppId : null)

    // Check if match is already over before starting next round
    if (hasWinner || nextRoundIndex >= formatN) {
      if (matchWinner === user.uid) {
        setMatchResultState('victory')
      } else if (matchWinner === oppId) {
        setMatchResultState('defeat')
      } else {
        setMatchResultState('draw')
      }

      await update(ref(db), {
        [`rooms/${matchId}/metadata/status`]: 'finished',
        [`rooms/${matchId}/state/winnerId`]: matchWinner,
        [`rooms/${matchId}/state/finishedAt`]: serverTimestamp(),
      })

      return
    }

    // ── Read room settings from RTDB to ensure correct difficulty & timeLimit ──
    const metaSnap = await get(ref(db, `rooms/${matchId}/metadata`))
    const meta = metaSnap.val() as { difficulty?: string; timeLimit?: number } | null
    const roomDifficulty = (meta?.difficulty ?? 'Medium').toLowerCase() as any
    const roomTimeLimit = meta?.timeLimit ?? PVP_TIME_LIMIT_DEFAULT

    const gamesSeq = roundScoresRef.current.gamesSequence || []
    let nextGame = gamesSeq[nextRoundIndex]
    if (!nextGame) {
      const selectedGames = roundScoresRef.current.selectedGames || ['sudoku']
      nextGame = selectedGames[Math.floor(Math.random() * selectedGames.length)]
      gamesSeq.push(nextGame)
      roundScoresRef.current.gamesSequence = gamesSeq
    }

    let nextBoardState: any

    if (nextGame === 'sudoku') {
      const { puzzle, solution } = generateSudoku(roomDifficulty)
      nextBoardState = { puzzle, solution, timeLimit: roomTimeLimit, gameType: nextGame }
    } else if (nextGame === 'minesweeper') {
      const diff = MINESWEEPER_DIFFS[roomDifficulty as keyof typeof MINESWEEPER_DIFFS] || MINESWEEPER_DIFFS['medium']
      const board = generateMinesweeper(diff.rows, diff.cols, diff.mines, -1, -1)
      nextBoardState = { board, mines: diff.mines, timeLimit: roomTimeLimit, gameType: nextGame }
    } else if (nextGame === 'shikaku') {
      const shikakuDiff = SHIKAKU_DIFFS[roomDifficulty as keyof typeof SHIKAKU_DIFFS] || SHIKAKU_DIFFS['medium']
      const { grid, solutionRects } = generateShikaku(shikakuDiff.size)
      nextBoardState = { grid, solutionRects, rectangles: [], timeLimit: roomTimeLimit, gameType: nextGame }
    } else if (nextGame === 'kakuro') {
      const state = generateKakuro(roomDifficulty)
      nextBoardState = { ...state, timeLimit: roomTimeLimit, gameType: nextGame }
    } else if (nextGame === 'water-sort') {
      const state = generateWaterSort(roomDifficulty)
      nextBoardState = Array.isArray(state)
        ? { tubes: state, capacity: 4, timeLimit: roomTimeLimit, gameType: nextGame }
        : { ...state, timeLimit: roomTimeLimit, gameType: nextGame }
    } else if (nextGame === 'queens') {
      const state = generateQueens(roomDifficulty)
      nextBoardState = { ...state, timeLimit: roomTimeLimit, gameType: nextGame }
    } else if (nextGame === 'pipes') {
      const state = generatePipes(roomDifficulty)
      nextBoardState = { ...state, timeLimit: roomTimeLimit, gameType: nextGame }
    } else if (nextGame === 'binairo') {
      const state = generateBinairo(roomDifficulty)
      nextBoardState = { ...state, timeLimit: roomTimeLimit, gameType: nextGame }
    } else if (nextGame === 'bridges') {
      const state = generateBridges(roomDifficulty)
      nextBoardState = { ...state, timeLimit: roomTimeLimit, gameType: nextGame }
    } else if (nextGame === 'futoshiki') {
      const state = generateFutoshiki(roomDifficulty)
      nextBoardState = { ...state, timeLimit: roomTimeLimit, gameType: nextGame }

    } else if (nextGame === 'light-up') {
      const state = generateLightUp(roomDifficulty)
      nextBoardState = { ...state, timeLimit: roomTimeLimit, gameType: nextGame }
    } else if (nextGame === 'shift-maze') {
      const state = generateShiftMaze(roomDifficulty)
      nextBoardState = { ...state, timeLimit: roomTimeLimit, gameType: nextGame }
    } else if (nextGame === 'tents-and-trees') {
      const state = generateTentsAndTrees(roomDifficulty)
      nextBoardState = { ...state, timeLimit: roomTimeLimit, gameType: nextGame }
    } else if (nextGame === 'glyph-match') {
      const state = generateGlyphMatchBoard(roomDifficulty)
      nextBoardState = { ...state, timeLimit: roomTimeLimit, gameType: nextGame }
    } else {
      const { puzzle, solution } = generateSudoku(roomDifficulty)
      nextBoardState = { puzzle, solution, timeLimit: roomTimeLimit, gameType: 'sudoku' }
    }

    const newCurrentRound = nextRoundIndex + 1

    const newRoundScores = {
      ...roundScoresRef.current,
      currentRound: newCurrentRound,
      readyForNext: {},
    }

    // Push next_round_start event so guest loads it
    const eventsRefPath = ref(db, `rooms/${matchId}/state/events`)
    await push(eventsRefPath, {
      type: 'next_round_start',
      payload: { boardState: nextBoardState, newCurrentRound },
      senderId: user.uid,
      timestamp: serverTimestamp(),
    } satisfies GameEvent)

    // Host also sets local
    setRoundResultState(null)
    hasWonRef.current = false
    setGameState(nextBoardState as TState)
    setRoundScoresState(newRoundScores)
    setSecondsLeft(roomTimeLimit === 0 ? Infinity : roomTimeLimit)
    setCountdown(3)
    countdownRef.current = 3

    // Save to RTDB
    await update(ref(db), {
      [`rooms/${matchId}/state/seed`]: nextBoardState,
      [`rooms/${matchId}/state/startedAt`]: serverTimestamp(),
      [`rooms/${matchId}/state/roundScores`]: newRoundScores,
      [`rooms/${matchId}/metadata/gameType`]: nextBoardState.gameType,
      [`rooms/${matchId}/metadata/status`]: 'playing',
      // Reset readyForNext on both players
      [`rooms/${matchId}/players/${user.uid}/readyForNext`]: false,
    })

    // Reset opponent's readyForNext
    const oppId2 = Object.keys(roundScoresRef.current.scores).find(id => id !== user.uid)
    if (oppId2) {
      await update(ref(db, `rooms/${matchId}/players/${oppId2}`), { readyForNext: false })
    }
  }

  // ── Public Methods ──
  const updateState = useCallback(
    (newState: TState, timeElapsed: number = 0) => {
      // Lock screen during Countdown / Match over in PvP mode
      if (mode === 'pvp') {
        if (countdownRef.current !== null) return
        if (matchResultRef.current !== null || roundResultRef.current !== null) return
      }

      setGameState(newState)

      if (mode === 'solo') {
        pendingState.current = newState
        pendingTime.current = timeElapsed

        if (!user || !sessionIdRef.current) return
        if (debounceTimer.current) clearTimeout(debounceTimer.current)
        debounceTimer.current = setTimeout(async () => {
          if (!sessionIdRef.current || !pendingState.current) return
          const sessionRef = ref(db, `users/${user.uid}/solo_sessions/${sessionIdRef.current}`)
          await update(sessionRef, {
            currentState: JSON.parse(JSON.stringify(pendingState.current)),
            timeElapsed: pendingTime.current,
            updatedAt: serverTimestamp(),
          })
        }, debounceMs)
      }
    },
    [mode, user, debounceMs]
  )

  const createSession = useCallback(
    async (state: TState) => {
      if (mode !== 'solo' || !user) return
      if (state == null) {
        console.error('[useGameEngine] createSession called with undefined state - skipping.')
        return
      }
      
      const sessionsRef = ref(db, `users/${user.uid}/solo_sessions`)
      const newSessionRef = push(sessionsRef)
      
      // Extract the true gameType from the state payload to prevent closure stale bugs
      const actualGameType = (state as any).gameType || gameType;
      
      await set(newSessionRef, {
        gameType: actualGameType, // Use the extracted one!
        difficulty,
        isSpooky: !!isSpooky,
        currentState: JSON.parse(JSON.stringify(state)),
        timeElapsed: 0,
        isCompleted: false,
        updatedAt: serverTimestamp(),
        createdAt: serverTimestamp(),
      })

      if (newSessionRef.key) {
        setSessionId(newSessionRef.key)
        sessionIdRef.current = newSessionRef.key
      }
    },
    [mode, user, gameType, difficulty]
  )

  const markComplete = useCallback(
    async (timeElapsed: number) => {
      if (mode !== 'solo' || !user || !sessionIdRef.current) return
      
      const sessionRef = ref(db, `users/${user.uid}/solo_sessions/${sessionIdRef.current}`)
      const snap = await get(sessionRef)
      const existing = snap.val()

      const currentBest = existing?.personalBest ?? null
      const newBest = currentBest === null ? timeElapsed : Math.min(currentBest, timeElapsed)

      await update(sessionRef, {
        isCompleted: true,
        timeElapsed: timeElapsed,
        personalBest: newBest,
        updatedAt: serverTimestamp(),
      })
      
      const actualGameType = existing?.gameType || gameType
      
      // Record match result
      void recordMatchResult(user.uid, {
        gameId: actualGameType,
        mode: 'solo',
        difficulty,
        timeSpent: timeElapsed,
        isWin: true,
      })

      // --- ADD THIS BLOCK: Evaluate achievements & tags ---
      processGameCompletion({
        userId: user.uid,
        gameId: actualGameType,
        mode: 'solo',
        difficulty: difficulty || 'Medium',
        isWin: true,
        timeElapsed: timeElapsed,
        errorsMade: 0, // Set default to 0 for now
        isSpooky,
      }).then((res) => {
        if (res && res.newlyUnlockedTags?.length > 0) {
          window.dispatchEvent(
            new CustomEvent('achievements-unlocked', { detail: res.newlyUnlockedTags })
          )
        }
      }).catch(console.error)
      // --------------------------------------------------
    },
    [mode, user, gameType, difficulty]
  )

  const submitWin = useCallback(async () => {
    if (mode !== 'pvp') return
    if (hasWonRef.current || matchResultRef.current !== null || roundResultRef.current !== null) return
    await awardSelfWin()
  }, [mode, awardSelfWin])

  const toggleNextRoundReady = useCallback(async () => {
    if (mode !== 'pvp' || !user || !matchId) return

    // Read current state from RTDB
    const myPlayerRef = ref(db, `rooms/${matchId}/players/${user.uid}`)
    const snap = await get(myPlayerRef)
    const currentReady = snap.exists() ? snap.val().readyForNext ?? false : false
    const newReady = !currentReady

    // Optimistically set local roundScores ready state
    if (roundScoresRef.current) {
      setRoundScoresState({
        ...roundScoresRef.current,
        readyForNext: {
          ...roundScoresRef.current.readyForNext,
          [user.uid]: newReady,
        },
      })
    }

    await update(myPlayerRef, { readyForNext: newReady })
  }, [mode, user, matchId])

  const toggleRematch = useCallback(async () => {
    if (mode !== 'pvp' || !user || !matchId) return

    const myPlayerRef = ref(db, `rooms/${matchId}/players/${user.uid}`)
    const snap = await get(myPlayerRef)
    const currentRematch = snap.exists() ? snap.val().wantsRematch ?? false : false
    const newRematch = !currentRematch

    if (roundScoresRef.current) {
      setRoundScoresState({
        ...roundScoresRef.current,
        rematch: {
          ...roundScoresRef.current.rematch,
          [user.uid]: newRematch,
        },
      })
    }

    await update(myPlayerRef, { wantsRematch: newRematch })
  }, [mode, user, matchId])

  // Keep sessionIdRef updated
  useEffect(() => {
    sessionIdRef.current = sessionId
  }, [sessionId])

  const setMyEvent = useCallback(async (event: string | null) => {
    if (!user || !matchId) return
    const myPlayerRef = ref(db, `rooms/${matchId}/players/${user.uid}`)
    if (event === null) {
      await update(myPlayerRef, { event: null })
    } else {
      await update(myPlayerRef, { event })
    }
  }, [user, matchId])

  return {
    isLoading,
    error,
    gameState,
    updateState,
    sessionId,
    restoredTime,
    createSession,
    markComplete,
    opponent,
    myDisplayName,
    isPlayer1,
    secondsLeft,

    matchResult,
    roundResult,
    roundScores,
    countdown,
    opponentStatus,
    opponentEvent,

    submitWin,
    toggleNextRoundReady,
    toggleRematch,
    setMyEvent,
  }
}
