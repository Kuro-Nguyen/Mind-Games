'use client'

/**
 * lib/use-lobby.ts
 * ─────────────────────────────────────────────────────────
 * Manages the entire Custom Room lobby lifecycle:
 *   • Creates / finds the pvp_matches row by room_code
 *   • Subscribes to Supabase Realtime Presence on lobby:{roomCode}
 *   • Tracks both players' ready state via Presence metadata
 *   • When both are ready, host generates + saves the shared puzzle
 *     then sets status = 'playing'; DB change triggers navigation for both
 */

import { useCallback, useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/supabase/client'
import { useAuth } from '@/components/auth-provider'
import { generatePuzzle as generateSudoku } from '@/lib/sudoku'
import { generateBoard as generateMinesweeper, DIFFICULTIES as MINESWEEPER_DIFFS } from '@/lib/minesweeper'
import { generatePuzzle as generateShikaku, DIFFICULTIES as SHIKAKU_DIFFS } from '@/lib/shikaku'
import { generateKakuro } from '@/lib/kakuro'
import { generateWaterSort } from '@/lib/watersort'
import { generateQueens } from '@/lib/queens'
import { generatePipes } from '@/lib/pipes'
import { generateBinairo } from '@/lib/binairo'

// ─────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────

export interface PlayerInfo {
  userId: string
  displayName: string
  avatarInitial: string
  isReady: boolean
}

/** Presence metadata tracked by each player */
interface PresenceMeta {
  userId: string
  displayName: string
  isReady: boolean
  isHost: boolean
  timeLimit?: number
  difficulty?: 'Easy' | 'Medium' | 'Hard' | 'Extreme'
  selectedGames?: string[]
  format?: string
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
  const supabase = createClient()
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
  const [difficulty, setDifficultyState] = useState<'Easy'|'Medium'|'Hard'|'Extreme'>('Medium')
  const [selectedGames, setSelectedGamesState] = useState<string[]>(['sudoku'])
  const [format, setFormatState] = useState('Best of 1')

  // Stable refs so closures don't go stale
  const matchIdRef = useRef<string | null>(null)
  const isHostRef = useRef(false)
  const instanceIdRef = useRef(Math.random().toString(36).substring(7))
  const myReadyRef = useRef(false)
  const hasStartedRef = useRef(false)
  const channelRef = useRef<ReturnType<typeof supabase.channel> | null>(null)
  const myDisplayNameRef = useRef('')
  const hasJoinedRef = useRef(false)

  const CODE = roomCode.toUpperCase()

  // ── helpers ──────────────────────────────────────────────

  function presenceToPlayer(meta: PresenceMeta): PlayerInfo {
    return {
      userId: meta.userId,
      displayName: meta.displayName || 'Player',
      avatarInitial: (meta.displayName || 'P')[0].toUpperCase(),
      isReady: meta.isReady,
    }
  }

  /** Called by the host once both players are ready */
  async function startMatch() {
    if (!isHostRef.current || !matchIdRef.current || hasStartedRef.current) return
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
    let board_state: any

    if (firstGame === 'sudoku') {
      const { puzzle, solution } = generateSudoku(difficulty.toLowerCase() as any)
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
    } else {
      const { puzzle, solution } = generateSudoku(difficulty.toLowerCase() as any)
      board_state = { puzzle, solution, timeLimit, gameType: 'sudoku' }
    }

    // Initialize round_scores for series tracking
    const round_scores = {
      format: n,
      currentRound: 1,
      gamesSequence,
      selectedGames,
      scores: {
        [user!.id]: 0,
      },
      readyForNext: {
        [user!.id]: false,
      },
      rematch: {}
    }

    const { error: updateError } = await supabase
      .from('pvp_matches')
      .update({
        board_state,
        round_scores,
        started_at: new Date().toISOString(),
        status: 'playing',
        game_type: board_state.gameType,
      })
      .eq('id', matchIdRef.current)
      
    if (updateError) {
      console.error('Failed to start match:', updateError)
      hasStartedRef.current = false // Allow retrying
      // @ts-ignore
      alert('Failed to start match: ' + updateError.message)
      return
    }
    
    // Notify the guest via broadcast
    if (channelRef.current) {
      channelRef.current.send({
        type: 'broadcast',
        event: 'match_start',
        payload: { matchId: matchIdRef.current },
      })
    }
    
    // Host redirects after a short delay to ensure broadcast is sent
    setTimeout(() => {
      router.push(`/pvp/${matchIdRef.current}`)
    }, 200)
  }

  // ── Presence sync handler ─────────────────────────────────

  const syncPresence = useCallback((channel: ReturnType<typeof supabase.channel>) => {
    const state = channel.presenceState<PresenceMeta>()
    let foundHost: PlayerInfo | null = null
    let foundGuest: PlayerInfo | null = null

    for (const [, presences] of Object.entries(state)) {
      for (const meta of (presences as PresenceMeta[])) {
        if (!meta) continue
        if (meta.isHost) {
          foundHost = presenceToPlayer(meta)
          if (meta.timeLimit) setTimeLimitState(prev => prev !== meta.timeLimit ? meta.timeLimit! : prev)
          if (meta.difficulty) setDifficultyState(prev => prev !== meta.difficulty ? meta.difficulty! : prev)
          if (meta.selectedGames) setSelectedGamesState(prev => JSON.stringify(prev) !== JSON.stringify(meta.selectedGames) ? meta.selectedGames! : prev)
          if (meta.format) setFormatState(prev => prev !== meta.format ? meta.format! : prev)
        } else {
          foundGuest = presenceToPlayer(meta)
        }
      }
    }
    setHost(foundHost)
    setGuest(foundGuest)
  }, [])

  // ── 1. Mount: find or create match, subscribe Presence ───

  useEffect(() => {
    if (isAuthLoading) return

    if (!user) {
      setIsLoading(false)
      setError('You must be signed in to join a room.')
      return
    }

    let cancelled = false

    async function setup() {
      if (!user) return

      // a) Find existing match by room_code
      const { data: existing } = await supabase
        .from('pvp_matches')
        .select('id, player_1, player_2, status')
        .eq('room_code', CODE)
        .maybeSingle()

      if (cancelled) return

      let currentMatchId: string
      let currentIsHost: boolean

      const existingRow = existing

      if (!existingRow) {
        // b) Host: create a new match
        const { data: created, error: insertErr } = await supabase
          .from('pvp_matches')
          .insert({
            player_1: user.id,
            match_type: 'custom',
            game_type: 'sudoku',
            difficulty: 'Medium',
            room_code: CODE,
            status: 'waiting',
          })
          .select('id')
          .single()

        if (insertErr || !created) {
          console.error('Insert error:', insertErr)
          setError(`Could not create room: ${insertErr?.message || 'Unknown error'}`)
          setIsLoading(false)
          return
        }

        currentMatchId = (created as any).id
        currentIsHost = true
      } else {
        // c) Guest or returning host
        currentMatchId = existingRow.id
        currentIsHost = existingRow.player_1 === user.id

        // Redirect if match already started
        if (existingRow.status === 'playing' || existingRow.status === 'finished') {
          router.push(`/pvp/${currentMatchId}`)
          return
        }

        // Guest: claim the player_2 slot if empty
        if (!currentIsHost && !existingRow.player_2) {
          const { error: joinError, data: joinData } = await supabase
            .from('pvp_matches')
            .update({ player_2: user.id })
            .eq('id', currentMatchId)
            .select('id')

          if (joinError || !joinData || joinData.length === 0) {
            console.error('Join error:', joinError)
            setError(`Could not join room. Your Supabase RLS policy is blocking the guest from updating the match to join it!`)
            setIsLoading(false)
            return
          }
        }
      }

      if (cancelled) return

      matchIdRef.current = currentMatchId
      isHostRef.current = currentIsHost
      setMatchId(currentMatchId)
      setIsHost(currentIsHost)

      // d) Fetch my display name
      const { data: profile } = await supabase
        .from('users')
        .select('display_name')
        .eq('id', user.id)
        .single()

      const displayName =
        (profile as any)?.display_name ||
        user.email?.split('@')[0] ||
        'Player'
      myDisplayNameRef.current = displayName

      if (cancelled) return

      const channel = supabase.channel(`lobby:${CODE}`, {
        config: { presence: { key: instanceIdRef.current } },
      })

      channel
        .on('presence', { event: 'sync' }, () => syncPresence(channel))
        .on('presence', { event: 'join' }, () => syncPresence(channel))
        .on('presence', { event: 'leave' }, () => syncPresence(channel))
        .on('broadcast', { event: 'match_start' }, ({ payload }) => {
          if (payload.matchId) {
            router.push(`/pvp/${payload.matchId}`)
          }
        })
        .subscribe(async (status) => {
          if (status === 'SUBSCRIBED') {
            hasJoinedRef.current = true
            await channel.track({
              userId: user.id,
              displayName: myDisplayNameRef.current,
              isReady: myReadyRef.current,
              isHost: currentIsHost,
              timeLimit: currentIsHost ? 600 : undefined,
              difficulty: currentIsHost ? 'Medium' : undefined,
              selectedGames: currentIsHost ? ['sudoku'] : undefined,
              format: currentIsHost ? 'Best of 1' : undefined,
            } satisfies PresenceMeta)
          }
        })

      channelRef.current = channel

      setIsLoading(false)
    }

    setup()

    return () => {
      cancelled = true
      if (channelRef.current) {
        supabase.removeChannel(channelRef.current)
        channelRef.current = null
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id, CODE, isAuthLoading])

  // ── 2. toggleReady ───────────────────────────────────────

  const toggleReady = useCallback(async () => {
    if (!channelRef.current) return

    const newReady = !myReadyRef.current
    myReadyRef.current = newReady
    setMyReadyState(newReady)
  }, [])

  // ── 3. setTimeLimit ──────────────────────────────────────

  const setTimeLimit = useCallback(async (limit: number) => {
    if (!channelRef.current || !isHostRef.current) return
    setTimeLimitState(limit)
  }, [])

  // ── Sync Presence on State Change (Debounced) ────────────
  useEffect(() => {
    if (!channelRef.current || !hasJoinedRef.current) return
    const timer = setTimeout(() => {
      if (!channelRef.current || !user) return
      channelRef.current.track({
        userId: user.id,
        displayName: myDisplayNameRef.current,
        isReady: myReadyRef.current,
        isHost: isHostRef.current,
        timeLimit: isHostRef.current ? timeLimit : undefined,
        difficulty: isHostRef.current ? difficulty : undefined,
        selectedGames: isHostRef.current ? selectedGames : undefined,
        format: isHostRef.current ? format : undefined,
      } satisfies PresenceMeta).catch(err => console.error('Presence track error:', err))
    }, 300)
    return () => clearTimeout(timer)
  }, [timeLimit, difficulty, selectedGames, format, myReadyState])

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
    setDifficulty: async (diff: 'Easy'|'Medium'|'Hard'|'Extreme') => {
      if (!channelRef.current || !isHostRef.current) return
      setDifficultyState(diff)
    },
    selectedGames,
    setSelectedGames: async (games: string[]) => {
      if (!channelRef.current || !isHostRef.current) return
      setSelectedGamesState(games)
    },
    format,
    setFormat: async (newFormat: string) => {
      if (!channelRef.current || !isHostRef.current) return
      setFormatState(newFormat)
    },
    toggleReady,
    startMatch,
  }
}
