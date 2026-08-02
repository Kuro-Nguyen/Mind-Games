'use client'

/**
 * lib/use-game-session.ts
 * ─────────────────────────────────────────────────────────
 * React hook that manages a `game_sessions` row in Supabase.
 *
 * Responsibilities
 * ────────────────
 *  • On mount  — fetch the user's most-recent active session for the given
 *                gameType.  If found, return the saved state + time.
 *  • createSession(state) — insert a fresh row and return its id.
 *  • save(state, timeElapsed) — debounced upsert so rapid moves don't
 *                               flood the database.  Also called on unmount
 *                               to flush the final state.
 *  • markComplete(timeElapsed) — set is_completed = true and personal_best.
 */

import { useCallback, useEffect, useRef, useState } from 'react'
import { createClient } from '@/supabase/client'
import { useAuth } from '@/components/auth-provider'
import type { SudokuGrid } from '@/lib/sudoku'

/** The shape we persist in `current_state` JSONB. */
export interface SavedSudokuState {
  puzzle: SudokuGrid   // givens (original puzzle with 0s)
  board: SudokuGrid    // current player board
  solution: SudokuGrid // for win checking
}

interface UseGameSessionOptions {
  gameType: string
  difficulty: 'Easy' | 'Medium' | 'Hard' | 'Extreme'
  /** Debounce window in ms before writing to Supabase. Default: 3000 */
  debounceMs?: number
}

interface UseGameSessionReturn {
  /** true while the initial session fetch is in flight */
  isLoadingSession: boolean
  /** The restored session id (null if new game or not signed in) */
  sessionId: string | null
  /** Restored game state from Supabase (null = start fresh) */
  restoredState: SavedSudokuState | null
  /** Restored timer value in seconds */
  restoredTime: number
  /** Call once when a new puzzle is generated to create a DB row */
  createSession: (state: SavedSudokuState) => Promise<void>
  /** Call on every meaningful board change – debounced internally */
  save: (state: SavedSudokuState, timeElapsed: number) => void
  /** Call when the puzzle is solved */
  markComplete: (timeElapsed: number) => Promise<void>
}

const DEBOUNCE_MS = 3_000

export function useGameSession({
  gameType,
  difficulty,
  debounceMs = DEBOUNCE_MS,
}: UseGameSessionOptions): UseGameSessionReturn {
  const supabase = createClient()
  const { user } = useAuth()

  const [isLoadingSession, setIsLoadingSession] = useState(true)
  const [sessionId, setSessionId] = useState<string | null>(null)
  const [restoredState, setRestoredState] = useState<SavedSudokuState | null>(null)
  const [restoredTime, setRestoredTime] = useState(0)

  // Refs to hold the latest state for the flush-on-unmount effect
  const pendingState = useRef<SavedSudokuState | null>(null)
  const pendingTime = useRef<number>(0)
  const sessionIdRef = useRef<string | null>(null)
  const debounceTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  // Keep sessionIdRef in sync with state
  useEffect(() => {
    sessionIdRef.current = sessionId
  }, [sessionId])

  // ── 1. On mount: fetch active session ────────────────────
  useEffect(() => {
    if (!user) {
      setIsLoadingSession(false)
      return
    }

    let cancelled = false
    ;(async () => {
      const { data, error } = await supabase
        .from('game_sessions')
        .select('id, current_state, time_elapsed')
        .eq('user_id', user.id)
        .eq('game_type', gameType)
        .eq('is_completed', false)
        .order('updated_at', { ascending: false })
        .limit(1)
        .maybeSingle()

      if (cancelled) return

      if (!error && data) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const row = data as any
        setSessionId(row.id)
        sessionIdRef.current = row.id
        const state = row.current_state as SavedSudokuState | null
        if (state?.board && state?.puzzle && state?.solution) {
          setRestoredState(state)
          setRestoredTime(row.time_elapsed ?? 0)
        }
      }
      setIsLoadingSession(false)
    })()

    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id, gameType])

  // ── 2. createSession ─────────────────────────────────────
  const createSession = useCallback(
    async (state: SavedSudokuState) => {
      if (!user) return
      const { data, error } = await supabase
        .from('game_sessions')
        .insert({
          user_id: user.id,
          game_type: gameType,
          difficulty,
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          current_state: state as unknown as any,
          time_elapsed: 0,
          is_completed: false,
        })
        .select('id')
        .single()

      if (!error && data) {
        setSessionId(data.id)
        sessionIdRef.current = data.id
      }
    },
    [user, gameType, difficulty, supabase],
  )

  // ── 3. save (debounced) ──────────────────────────────────
  const save = useCallback(
    (state: SavedSudokuState, timeElapsed: number) => {
      // Always keep the latest pending data
      pendingState.current = state
      pendingTime.current = timeElapsed

      if (!user || !sessionIdRef.current) return

      if (debounceTimer.current) clearTimeout(debounceTimer.current)
      debounceTimer.current = setTimeout(async () => {
        if (!sessionIdRef.current || !pendingState.current) return
        await supabase
          .from('game_sessions')
          .update({
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            current_state: pendingState.current as unknown as any,
            time_elapsed: pendingTime.current,
          })
          .eq('id', sessionIdRef.current)
      }, debounceMs)
    },
    [user, debounceMs, supabase],
  )

  // ── 4. Flush on unmount ──────────────────────────────────
  useEffect(() => {
    return () => {
      if (debounceTimer.current) clearTimeout(debounceTimer.current)
      // Fire-and-forget final save
      if (user && sessionIdRef.current && pendingState.current) {
        void supabase
          .from('game_sessions')
          .update({
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            current_state: pendingState.current as unknown as any,
            time_elapsed: pendingTime.current,
          })
          .eq('id', sessionIdRef.current)
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // ── 5. markComplete ──────────────────────────────────────
  const markComplete = useCallback(
    async (timeElapsed: number) => {
      if (!user || !sessionIdRef.current) return

      // Fetch existing personal_best to compare
      const { data: existing } = await supabase
        .from('game_sessions')
        .select('personal_best')
        .eq('id', sessionIdRef.current)
        .single()

      const currentBest = existing?.personal_best ?? null
      const newBest =
        currentBest === null ? timeElapsed : Math.min(currentBest, timeElapsed)

      await supabase
        .from('game_sessions')
        .update({
          is_completed: true,
          time_elapsed: timeElapsed,
          personal_best: newBest,
        })
        .eq('id', sessionIdRef.current)
    },
    [user, supabase],
  )

  return {
    isLoadingSession,
    sessionId,
    restoredState,
    restoredTime,
    createSession,
    save,
    markComplete,
  }
}
