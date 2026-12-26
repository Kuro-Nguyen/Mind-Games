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
  set,
  get,
  update,
  onValue,
  onDisconnect,
  off,
  serverTimestamp,
  remove,
} from 'firebase/database'
import { firestore } from '@/lib/firebase'
import { doc, getDoc } from 'firebase/firestore'
import { PLAYER_TAGS, getTagTier } from '@/lib/tags-config'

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
import { generateFogLabyrinth } from '@/lib/fog-labyrinth'
import { buildGridPuzzle, isGridGame } from '@/lib/grid-puzzles'
import { generateGlyphMatchBoard } from '@/lib/glyph-match'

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
  const playersRef = () => ref(db, `rooms/${CODE}/players`)
  const playerRef = (uid: string) => ref(db, `rooms/${CODE}/players/${uid}`)
  const statusRef = () => ref(db, `rooms/${CODE}/metadata/status`)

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

    let cancelled = false
    // Collect unsubscribe functions for cleanup
    const unsubs: (() => void)[] = []

    async function setup() {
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

      // a) Check if room already exists
      const metaSnap = await get(metadataRef())
      if (cancelled) return

      let currentIsHost: boolean

      if (!metaSnap.exists()) {
        // b) Host: create the room
        currentIsHost = true

        await set(roomRef(), {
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
        })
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
        if (metadata.status === 'playing' || metadata.status === 'finished') {
          isNavigatingToGameRef.current = true
          router.push(`/pvp/${CODE}`)
          return
        }

        // Write our player node (idempotent for returning host)
        await update(playerRef(user.uid), {
          displayName,
          photoURL: user.photoURL || null, // null removes it if undefined
          equippedTags,
          isHost: currentIsHost,
          online: true,
        })
      }

      if (cancelled) return

      isHostRef.current = currentIsHost
      setIsHost(currentIsHost)
      setMatchId(CODE)

      // d) Set up onDisconnect for presence
      const myRef = playerRef(user.uid)
      onDisconnect(myRef).update({ online: false, isReady: false })

      // e) Listen to .info/connected to re-assert presence on reconnect
      const connectedRef = ref(db, '.info/connected')
      const connUnsub = onValue(connectedRef, (snap) => {
        if (snap.val() === true) {
          // Re-assert online status + set up onDisconnect again
          update(myRef, { online: true })
          onDisconnect(myRef).update({ online: false, isReady: false })
        }
      })
      unsubs.push(() => off(connectedRef))

      // f) Listen to players/ for roster changes
      const playersUnsub = onValue(playersRef(), (snap) => {
        if (!snap.exists()) return
        const players = snap.val() as Record<string, PlayerNode>

        let foundHost: PlayerInfo | null = null
        let foundGuest: PlayerInfo | null = null

        for (const [uid, node] of Object.entries(players)) {
          if (node.isHost) {
            foundHost = playerNodeToInfo(uid, node)
          } else {
            foundGuest = playerNodeToInfo(uid, node)
            guestUserIdRef.current = uid
          }
        }

        setHost(foundHost)
        setGuest(foundGuest)
      })
      unsubs.push(() => off(playersRef()))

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
      })
      unsubs.push(() => off(metadataRef()))

      setIsLoading(false)
    }

    setup()

    return () => {
      cancelled = true
      unsubs.forEach((fn) => fn())
      if (user && !isNavigatingToGameRef.current) {
        remove(playerRef(user.uid)).catch(console.error)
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
    await update(playerRef(user.uid), { isReady: newReady })
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.uid, CODE])

  // ── 3. Host setting setters ──────────────────────────────

  const setTimeLimit = useCallback(async (limit: number) => {
    if (!isHostRef.current) return
    setTimeLimitState(limit)
    await update(metadataRef(), { timeLimit: limit })
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [CODE])

  const setDifficulty = useCallback(async (diff: 'Easy' | 'Medium' | 'Hard' | 'Extreme') => {
    if (!isHostRef.current) return
    setDifficultyState(diff)
    await update(metadataRef(), { difficulty: diff })
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [CODE])

  const setSelectedGames = useCallback(async (games: string[]) => {
    if (!isHostRef.current) return
    setSelectedGamesState(games)
    await update(metadataRef(), { selectedGames: games })
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [CODE])

  const setFormat = useCallback(async (newFormat: string) => {
    if (!isHostRef.current) return
    setFormatState(newFormat)
    await update(metadataRef(), { format: newFormat })
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [CODE])

  // ── 4. startMatch — called by the host ───────────────────

  async function startMatch() {
    if (!isHostRef.current || hasStartedRef.current || !user) return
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

    const firstGame = gamesSequence[0] || 'sudoku'
    let board_state: Record<string, any>

    if (isGridGame(firstGame)) {
      board_state = { ...buildGridPuzzle(firstGame, difficulty).state, timeLimit }
    } else if (firstGame === 'sudoku') {
      const { puzzle, solution } = generateSudoku(difficulty.toLowerCase() as 'easy' | 'medium' | 'hard' | 'extreme')
      board_state = { puzzle, solution, timeLimit, gameType: firstGame }
    } else if (firstGame === 'minesweeper') {
      const diff = MINESWEEPER_DIFFS[difficulty.toLowerCase() as keyof typeof MINESWEEPER_DIFFS]
      const board = generateMinesweeper(diff.rows, diff.cols, diff.mines, 0, 0)
      board_state = { board, mines: diff.mines, timeLimit, gameType: firstGame }
    } else if (firstGame === 'shikaku') {
      const { grid, solutionRects } = generateShikaku(SHIKAKU_DIFFS[difficulty.toLowerCase() as keyof typeof SHIKAKU_DIFFS].size)
      board_state = { grid, solutionRects, rectangles: [], timeLimit, gameType: firstGame }
    } else if (firstGame === 'kakuro') {
      const state = generateKakuro(difficulty.toLowerCase())
      board_state = { ...state, timeLimit, gameType: firstGame }
    } else if (firstGame === 'water-sort') {
      const state = generateWaterSort(difficulty.toLowerCase())
      board_state = { ...state, timeLimit, gameType: firstGame }
    } else if (firstGame === 'queens') {
      const state = generateQueens(difficulty.toLowerCase())
      board_state = { ...state, timeLimit, gameType: firstGame }
    } else if (firstGame === 'pipes') {
      const state = generatePipes(difficulty.toLowerCase())
      board_state = { ...state, timeLimit, gameType: firstGame }
    } else if (firstGame === 'binairo') {
      const state = generateBinairo(difficulty.toLowerCase())
      board_state = { ...state, timeLimit, gameType: firstGame }
    } else if (firstGame === 'bridges') {
      const state = generateBridges(difficulty.toLowerCase())
      board_state = { ...state, timeLimit, gameType: firstGame }
    } else if (firstGame === 'futoshiki') {
      const state = generateFutoshiki(difficulty.toLowerCase())
      board_state = { ...state, timeLimit, gameType: firstGame }

    } else if (firstGame === 'light-up') {
      const state = generateLightUp(difficulty.toLowerCase())
      board_state = { ...state, timeLimit, gameType: firstGame }
    } else if (firstGame === 'shift-maze') {
      const state = generateShiftMaze(difficulty.toLowerCase())
      board_state = { ...state, timeLimit, gameType: firstGame }
    } else if (firstGame === 'tents-and-trees') {
      const state = generateTentsAndTrees(difficulty.toLowerCase())
      board_state = { ...state, timeLimit, gameType: firstGame }
    } else if (firstGame === 'fog-labyrinth') {
      const state = generateFogLabyrinth(difficulty.toLowerCase())
      board_state = { ...state, timeLimit, gameType: firstGame }
    } else if (firstGame === 'glyph-match') {
      const state = generateGlyphMatchBoard(difficulty)
      board_state = { ...state, timeLimit }
    } else {
      const { puzzle, solution } = generateSudoku(difficulty.toLowerCase() as 'easy' | 'medium' | 'hard' | 'extreme')
      board_state = { puzzle, solution, timeLimit, gameType: 'sudoku' }
    }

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

    try {
      // Write the game seed + round scores + update status atomically
      await update(ref(db, `rooms/${CODE}`), {
        'state/seed': board_state,
        'state/startedAt': serverTimestamp(),
        'state/roundScores': round_scores,
        'metadata/status': 'playing',
        'metadata/gameType': board_state.gameType,
      })
    } catch (err) {
      console.error('Failed to start match:', err)
      hasStartedRef.current = false
      window.alert('Failed to start match: ' + (err as Error).message)
      return
    }

    // Navigation happens via the metadata listener (status → 'playing')
    // but we also push explicitly for the host as a safety net
    isNavigatingToGameRef.current = true
    router.push(`/pvp/${CODE}`)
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
