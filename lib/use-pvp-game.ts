'use client'

/**
 * lib/use-pvp-game.ts
 * ─────────────────────────────────────────────────────────
 * Manages the in-game PvP state for Blind Race Sudoku:
 *   • Loads shared puzzle from pvp_matches.board_state
 *   • Runs a server-synced countdown from pvp_matches.started_at
 *   • Subscribes to Broadcast channel for victory / forfeit events
 *   • Uses Presence to detect opponent disconnect (auto-forfeit)
 *   • submitWin() validates the board and declares the winner
 */

import { useCallback, useEffect, useRef, useState } from 'react'
import { createClient } from '@/supabase/client'
import { useAuth } from '@/components/auth-provider'
import { isBoardComplete } from '@/lib/sudoku'
import type { SudokuGrid } from '@/lib/sudoku'

// ─────────────────────────────────────────────────────────
// Constants
// ─────────────────────────────────────────────────────────

const PVP_TIME_LIMIT = 600 // 10 minutes in seconds

// ─────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────

export interface OpponentInfo {
  userId: string
  displayName: string
  avatarInitial: string
}

export type GameResult = 'victory' | 'defeat' | 'draw' | null
export type OpponentStatus = 'solving' | 'finished' | 'disconnected'

export interface PvpGameState {
  isLoading: boolean
  error: string | null
  puzzle: SudokuGrid | null
  solution: SudokuGrid | null
  board: SudokuGrid | null
  setBoard: (board: SudokuGrid) => void
  opponent: OpponentInfo | null
  myDisplayName: string
  isPlayer1: boolean
  secondsLeft: number
  gameResult: GameResult
  opponentStatus: OpponentStatus
  submitWin: () => Promise<void>
}

// ─────────────────────────────────────────────────────────
// Hook
// ─────────────────────────────────────────────────────────

export function usePvpGame(matchId: string): PvpGameState {
  const supabase = createClient()
  const { user } = useAuth()

  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [puzzle, setPuzzle] = useState<SudokuGrid | null>(null)
  const [solution, setSolution] = useState<SudokuGrid | null>(null)
  const [board, setBoard] = useState<SudokuGrid | null>(null)
  const [opponent, setOpponent] = useState<OpponentInfo | null>(null)
  const [myDisplayName, setMyDisplayName] = useState('You')
  const [isPlayer1, setIsPlayer1] = useState(false)
  const [secondsLeft, setSecondsLeft] = useState(PVP_TIME_LIMIT)
  const [gameResult, setGameResult] = useState<GameResult>(null)
  const [opponentStatus, setOpponentStatus] = useState<OpponentStatus>('solving')

  // Refs to prevent stale closures in async callbacks
  const hasWonRef = useRef(false)
  const gameResultRef = useRef<GameResult>(null)
  const matchChannelRef = useRef<ReturnType<typeof supabase.channel> | null>(null)
  const presenceChannelRef = useRef<ReturnType<typeof supabase.channel> | null>(null)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  function setResult(result: GameResult) {
    gameResultRef.current = result
    setGameResult(result)
  }

  // ── Award win to local player ─────────────────────────────

  const awardSelfWin = useCallback(async () => {
    if (!user) return
    if (hasWonRef.current || gameResultRef.current !== null) return
    hasWonRef.current = true

    if (timerRef.current) clearInterval(timerRef.current)
    setResult('victory')

    matchChannelRef.current?.send({
      type: 'broadcast',
      event: 'victory',
      payload: { winnerId: user.id },
    })

    await supabase
      .from('pvp_matches')
      .update({
        winner_id: user.id,
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        status: 'finished',
        finished_at: new Date().toISOString(),
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
      })
      .eq('id', matchId)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [matchId, user?.id])

  // ── Handle time expiry (draw) ─────────────────────────────

  async function handleDraw() {
    if (gameResultRef.current !== null) return
    setResult('draw')
    await supabase
      .from('pvp_matches')
      .update({
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        status: 'draw',
        finished_at: new Date().toISOString(),
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
      })
      .eq('id', matchId)
  }

  // ── 1. Load match data & subscribe ───────────────────────

  useEffect(() => {
    if (!user) return

    let cancelled = false

    async function loadAndSubscribe() {
      if (!user) return
      const { data: match, error: fetchError } = await supabase
        .from('pvp_matches')
        .select('*')
        .eq('id', matchId)
        .maybeSingle()

      console.log('usePvpGame fetch result:', { matchId, match, fetchError })

      if (fetchError || !match) {
        if (!cancelled) {
          console.error('Fetch match error:', fetchError)
          setError(`Match not found: ${fetchError?.message || 'Unknown error'}`)
          setIsLoading(false)
        }
        return
      }

      if (cancelled) return

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const row = match
      const myIsPlayer1 = row.player_1 === user.id
      setIsPlayer1(myIsPlayer1)

      // Load shared puzzle from board_state
      const boardState = row.board_state as {
        puzzle: SudokuGrid
        solution: SudokuGrid
        timeLimit?: number
      } | null

      if (boardState?.puzzle && boardState?.solution) {
        setPuzzle(boardState.puzzle)
        setSolution(boardState.solution)
        // Player's working board starts as a copy of the puzzle
        setBoard(boardState.puzzle.map((r: number[]) => [...r]))
      } else {
        setError('Puzzle data missing. Please restart the match.')
        setIsLoading(false)
        return
      }

      // Already finished?
      if (row.status === 'finished') {
        if (row.winner_id === user.id) setResult('victory')
        else if (row.winner_id) setResult('defeat')
        else setResult('draw')
      } else if (row.status === 'draw') {
        setResult('draw')
      }

      // Load opponent profile
      const opponentId = myIsPlayer1 ? row.player_2 : row.player_1
      if (opponentId) {
        const { data: oppProfile } = await supabase
          .from('users')
          .select('display_name')
          .eq('id', opponentId)
          .single()
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const name = (oppProfile)?.display_name || 'Opponent'
        setOpponent({
          userId: opponentId,
          displayName: name,
          avatarInitial: name[0].toUpperCase(),
        })
      }

      // Load my profile
      const { data: myProfile } = await supabase
        .from('users')
        .select('display_name')
        .eq('id', user.id)
        .single()
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      setMyDisplayName((myProfile)?.display_name || user.email?.split('@')[0] || 'You')

      // Compute time remaining from started_at (server-sync)
      if (row.started_at) {
        const matchTimeLimit = boardState?.timeLimit || PVP_TIME_LIMIT
        const startedAt = new Date(row.started_at).getTime()
        const elapsedSecs = Math.floor((Date.now() - startedAt) / 1000)
        const remaining = Math.max(0, matchTimeLimit - elapsedSecs)
        setSecondsLeft(remaining)

        if (remaining > 0 && !row.status.includes('finished') && row.status !== 'draw') {
          timerRef.current = setInterval(() => {
            setSecondsLeft((s) => {
              if (s <= 1) {
                clearInterval(timerRef.current!)
                handleDraw()
                return 0
              }
              return s - 1
            })
          }, 1000)
        }
      }

      if (cancelled) return
      setIsLoading(false)

      // ── a) Broadcast channel for game events ──
      const matchChannel = supabase.channel(`match:${matchId}`)

      matchChannel
        .on('broadcast', { event: 'victory' }, ({ payload }) => {
          // Opponent won
          if (payload.winnerId !== user.id && gameResultRef.current === null) {
            if (timerRef.current) clearInterval(timerRef.current)
            setOpponentStatus('finished')
            setResult('defeat')
          }
        })
        .on('broadcast', { event: 'forfeit' }, ({ payload }) => {
          // Opponent forfeited (disconnected)
          if (payload.forfeiterId !== user.id && gameResultRef.current === null) {
            setOpponentStatus('disconnected')
            awardSelfWin()
          }
        })
        .subscribe()

      matchChannelRef.current = matchChannel

      // ── b) Presence channel for disconnect detection ──
      const presenceChannel = supabase.channel(`match_presence:${matchId}`, {
        config: { presence: { key: user.id } },
      })

      presenceChannel
        .on('presence', { event: 'leave' }, ({ leftPresences }) => {
          for (const p of leftPresences as unknown as Array<{ userId: string }>) {
            if (p.userId !== user.id && gameResultRef.current === null) {
              setOpponentStatus('disconnected')
              // Broadcast forfeit so the leaving player's remaining channel picks it up
              matchChannel.send({
                type: 'broadcast',
                event: 'forfeit',
                payload: { forfeiterId: p.userId },
              })
              awardSelfWin()
            }
          }
        })
        .subscribe(async (status) => {
          if (status === 'SUBSCRIBED') {
            await presenceChannel.track({ userId: user.id })
          }
        })

      presenceChannelRef.current = presenceChannel
    }

    loadAndSubscribe()

    return () => {
      cancelled = true
      if (timerRef.current) clearInterval(timerRef.current)
      if (matchChannelRef.current) supabase.removeChannel(matchChannelRef.current)
      if (presenceChannelRef.current) supabase.removeChannel(presenceChannelRef.current)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id, matchId])

  // ── 2. submitWin — called when player completes the board ─

  const submitWin = useCallback(async () => {
    if (!board || hasWonRef.current || gameResultRef.current !== null) return
    if (!isBoardComplete(board)) return
    await awardSelfWin()
  }, [board, awardSelfWin])

  // Automatically check for win condition when board updates
  useEffect(() => {
    if (board && isBoardComplete(board)) {
      submitWin()
    }
  }, [board, submitWin])

  return {
    isLoading,
    error,
    puzzle,
    solution,
    board,
    setBoard,
    opponent,
    myDisplayName,
    isPlayer1,
    secondsLeft,
    gameResult,
    opponentStatus,
    submitWin,
  }
}
