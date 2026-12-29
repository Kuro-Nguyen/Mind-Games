'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { get, push, ref, serverTimestamp, set, update, type DatabaseReference } from 'firebase/database'
import { useAuth } from '@/components/auth-provider'
import { db } from '@/lib/firebase'
import { initialMistakes, resumeSession, trackMistakes } from '@/lib/game-session'
import { saveResult, saveWithRetry } from '@/lib/services/save-result'
import { usePvP } from './usePvP'

export type OpponentInfo = {
  userId: string
  displayName: string
  avatarInitial: string
  photoURL?: string
}

export type GameResult = 'victory' | 'defeat' | 'draw' | null
export type OpponentStatus = 'solving' | 'finished' | 'disconnected'

export interface UseGameEngineOptions<TState> {
  mode: 'solo' | 'pvp'
  gameType: string
  /** Required for PvP — now the roomCode */
  matchId?: string
  /** Required for Solo */
  difficulty?: 'Easy' | 'Medium' | 'Hard' | 'Extreme'
  /** For solo mode auto-save */
  debounceMs?: number
}

interface Session {
  path: DatabaseReference
  owner: string
  gameType: string
  difficulty: string
  finished: boolean
  personalBest?: number
}

export function useGameEngine<TState>({
  mode, gameType, matchId, difficulty = 'Easy', debounceMs = 3000,
}: UseGameEngineOptions<TState>) {
  const { user, isLoading: waiting } = useAuth()
  const uid = user?.uid
  const [gameState, setGameState] = useState<TState | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [restoredTime, setRestoredTime] = useState(0)
  const [sessionId, setSessionId] = useState<string | null>(null)
  const active = useRef<Session | null>(null)
  const mistakes = useRef<number | undefined>(undefined)
  const pending = useRef<{ timer: ReturnType<typeof setTimeout>; write: () => void } | null>(null)
  const latest = useRef<TState | null>(null)
  const pvp = usePvP<TState>(mode === 'pvp' ? matchId : undefined, uid, waiting, setGameState, mistakes)

  const flush = useCallback(() => {
    const task = pending.current
    pending.current = null
    if (!task) return
    clearTimeout(task.timer)
    task.write()
  }, [])

  useEffect(() => {
    if (mode !== 'solo') return
    window.addEventListener('pagehide', flush)
    return () => {
      window.removeEventListener('pagehide', flush)
      flush()
    }
  }, [flush, mode])

  useEffect(() => {
    if (mode !== 'solo' || waiting) return
    setError(null)
    if (active.current?.owner === uid && active.current?.gameType === gameType && active.current.difficulty === difficulty) {
      setLoading(false)
      return
    }
    flush()
    active.current = null
    setSessionId(null)
    setRestoredTime(0)
    if (!uid) {
      setLoading(false)
      return
    }
    setGameState(null)
    setLoading(true)
    let cancelled = false
    const fail = () => {
      if (cancelled) return
      cancelled = true
      setError('Could not load your saved game.')
      setLoading(false)
    }
    const timeout = setTimeout(fail, 15000)
    const path = 'users/' + uid + '/solo_sessions'
    void get(ref(db, path)).then(snap => {
      if (cancelled || active.current) return
      const saved = resumeSession(snap.val(), gameType, difficulty)
      if (saved) {
        active.current = {
          path: ref(db, path + '/' + saved.id), owner: uid, gameType, difficulty,
          finished: false, personalBest: saved.personalBest,
        }
        latest.current = saved.currentState as TState
        mistakes.current = saved.errorsMade
        setGameState(latest.current)
        setSessionId(saved.id)
        setRestoredTime(saved.timeElapsed ?? 0)
      }
      setLoading(false)
    }).catch(fail).finally(() => clearTimeout(timeout))
    return () => {
      cancelled = true
      clearTimeout(timeout)
    }
  }, [mode, uid, waiting, gameType, difficulty, flush])

  const createSession = useCallback(async (state: TState) => {
    if (mode !== 'solo' || !uid) return
    flush()
    const actual = (state as { gameType?: string }).gameType ?? gameType
    const path = push(ref(db, 'users/' + uid + '/solo_sessions'))
    const session = { path, owner: uid, gameType: actual, difficulty, finished: false }
    active.current = session
    latest.current = state
    mistakes.current = initialMistakes(actual)
    setSessionId(path.key)
    setRestoredTime(0)
    // Only create the initial record once. A delayed retry must never reset a finished game.
    const record = {
      gameType: actual, difficulty, currentState: JSON.parse(JSON.stringify(state)),
      errorsMade: mistakes.current ?? null, timeElapsed: 0, isCompleted: false,
      updatedAt: serverTimestamp(), createdAt: serverTimestamp(),
    }
    try { await set(path, record) } catch {
      if (active.current === session) setError('Could not save your game.')
    }
  }, [mode, uid, gameType, difficulty, flush])

  const flagMistake = useCallback(() => {
    if (mistakes.current !== undefined) mistakes.current++
  }, [])

  const updateState = useCallback((state: TState, timeElapsed = 0) => {
    setGameState(state)
    latest.current = state
    mistakes.current = trackMistakes(mistakes.current, state)
    const session = active.current
    if (mode !== 'solo' || !session || session.owner !== uid || session.finished) return
    if (pending.current) clearTimeout(pending.current.timer)
    const errorsMade = mistakes.current ?? null
    pending.current = {
      timer: setTimeout(flush, debounceMs),
      write: () => {
        if (session.finished) return
        void update(session.path, {
          currentState: JSON.parse(JSON.stringify(state)), timeElapsed, errorsMade, updatedAt: serverTimestamp(),
        }).catch(() => {
          if (active.current === session && !session.finished) setError('Could not save your game.')
        })
      },
    }
  }, [mode, uid, debounceMs, flush])

  const markComplete = useCallback(async (timeElapsed: number, isWin = true) => {
    const session = active.current
    if (mode !== 'solo' || !uid || !session || session.owner !== uid || session.finished) return
    session.finished = true
    flush()
    const errorsMade = mistakes.current
    const data = {
      currentState: JSON.parse(JSON.stringify(latest.current)), isCompleted: true, timeElapsed,
      outcome: isWin ? 'won' : 'lost', errorsMade: errorsMade ?? null, updatedAt: serverTimestamp(),
      ...(isWin ? { personalBest: Math.min(session.personalBest ?? timeElapsed, timeElapsed) } : {}),
    }
    await saveWithRetry(async () => {
      await update(session.path, data)
      await saveResult(uid, {
        resultId: 'solo-' + session.path.key, gameId: session.gameType, mode: 'solo',
        difficulty, isWin, timeSpent: timeElapsed, errorsMade,
      })
    })
  }, [mode, uid, difficulty, flush])

  return {
    ...pvp, gameState, updateState, markComplete, flagMistake, sessionId, restoredTime, createSession,
    isLoading: mode === 'pvp' ? pvp.isLoading : waiting || loading,
    error: mode === 'pvp' ? pvp.error : error,
  }
}
