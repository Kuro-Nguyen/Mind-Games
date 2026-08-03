'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { createClient } from '@/supabase/client'
import { useAuth } from '@/components/auth-provider'
import { useRouter } from 'next/navigation'
import type { Database, Json } from '@/types/supabase'

// We need these imports for generating the next board if we are the host
import { generatePuzzle as generateSudoku } from '@/lib/sudoku'
import { generateBoard as generateMinesweeper, DIFFICULTIES as MINESWEEPER_DIFFS } from '@/lib/minesweeper'
import { generatePuzzle as generateShikaku, DIFFICULTIES as SHIKAKU_DIFFS } from '@/lib/shikaku'
import { generateKakuro } from '@/lib/kakuro'
import { generateWaterSort } from '@/lib/watersort'
import { generateQueens } from '@/lib/queens'
import { generatePipes } from '@/lib/pipes'
import { generateBinairo } from '@/lib/binairo'

export type OpponentInfo = {
  userId: string
  displayName: string
  avatarInitial: string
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
  /** Required for PvP */
  matchId?: string
  /** Required for Solo */
  difficulty?: 'Easy' | 'Medium' | 'Hard' | 'Extreme'
  /** For solo mode auto-save */
  debounceMs?: number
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
  
  submitWin: () => Promise<void>
  toggleNextRoundReady: () => void
  toggleRematch: () => void
}

const DEBOUNCE_MS = 3_000
const PVP_TIME_LIMIT_DEFAULT = 600

export function useGameEngine<TState>({
  mode,
  gameType,
  matchId,
  difficulty = 'Easy',
  debounceMs = DEBOUNCE_MS,
}: UseGameEngineOptions<TState>): UseGameEngineReturn<TState> {
  const supabase = createClient()
  const { user } = useAuth()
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
  const [myDisplayName, setMyDisplayName] = useState('You')
  const [isPlayer1, setIsPlayer1] = useState(false)
  const [secondsLeft, setSecondsLeft] = useState(PVP_TIME_LIMIT_DEFAULT)
  
  const [matchResult, setMatchResult] = useState<GameResult>(null)
  const [roundResult, setRoundResult] = useState<GameResult>(null)
  const [roundScores, setRoundScores] = useState<RoundScores | null>(null)
  
  const [countdown, setCountdown] = useState<number | null>(3)
  const [opponentStatus, setOpponentStatus] = useState<OpponentStatus>('solving')

  const hasWonRef = useRef(false)
  const matchResultRef = useRef<GameResult>(null)
  const roundResultRef = useRef<GameResult>(null)
  const roundScoresRef = useRef<RoundScores | null>(null)
  const countdownRef = useRef<number | null>(3)
  
  const matchChannelRef = useRef<ReturnType<typeof supabase.channel> | null>(null)
  const presenceChannelRef = useRef<ReturnType<typeof supabase.channel> | null>(null)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)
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

  // ── Helpers ──
  const awardSelfWin = useCallback(async () => {
    if (!user || mode !== 'pvp' || !matchId) return
    if (hasWonRef.current || matchResultRef.current !== null || roundResultRef.current !== null) return
    hasWonRef.current = true

    if (timerRef.current) clearInterval(timerRef.current)
    
    const scoresObj = roundScoresRef.current?.scores || {}
    const currentScore = (scoresObj[user.id] || 0) + 1
    const formatN = roundScoresRef.current?.format || 1
    const requiredToWin = Math.floor(formatN / 2) + 1
    const isMatchWin = currentScore >= requiredToWin
    
    setRoundResultState('victory')
    if (isMatchWin) {
      setMatchResultState('victory')
    }

    matchChannelRef.current?.send({
      type: 'broadcast',
      event: 'round_win',
      payload: { winnerId: user.id, isMatchWin },
    })

    const newScores = { ...scoresObj, [user.id]: currentScore }
    const newRoundScores = { ...roundScoresRef.current, scores: newScores } as RoundScores
    setRoundScoresState(newRoundScores)

    const updateData: Database['public']['Tables']['pvp_matches']['Update'] = { 
      round_scores: newRoundScores as unknown as Json 
    }
    
    if (isMatchWin) {
      updateData.winner_id = user.id
      updateData.status = 'finished'
      updateData.finished_at = new Date().toISOString()
    }
    
    await supabase
      .from('pvp_matches')
      .update(updateData)
      .eq('id', matchId)
      
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [matchId, user?.id, mode])

  async function handleDraw() {
    if (matchResultRef.current !== null || roundResultRef.current !== null || mode !== 'pvp' || !matchId) return
    
    setRoundResultState('draw')

    const currentRound = roundScoresRef.current?.currentRound || 0
    const formatN = roundScoresRef.current?.format || 1
    const isMatchDraw = currentRound >= formatN - 1
    
    if (isMatchDraw) {
      setMatchResultState('draw')
    }

    matchChannelRef.current?.send({
      type: 'broadcast',
      event: 'round_draw',
      payload: { isMatchDraw },
    })

    // Only host updates DB for draw state to prevent double update
    if (isPlayer1) {
      const updateData: Database['public']['Tables']['pvp_matches']['Update'] = {}
      if (isMatchDraw) {
        updateData.status = 'draw'
        updateData.finished_at = new Date().toISOString()
      }
      
      await supabase
        .from('pvp_matches')
        .update(updateData)
        .eq('id', matchId)
    }
  }

  // ── Solo Initialization ──
  useEffect(() => {
    if (mode !== 'solo') return
    if (!user) {
      setIsLoading(false)
      return
    }

    let cancelled = false
    ;(async () => {
      const { data, error: fetchError } = await supabase
        .from('game_sessions')
        .select('id, current_state, time_elapsed')
        .eq('user_id', user.id)
        .eq('game_type', gameType)
        .eq('difficulty', difficulty)
        .eq('is_completed', false)
        .order('updated_at', { ascending: false })
        .limit(1)
        .maybeSingle()

      if (cancelled) return

      if (!fetchError && data) {
        setSessionId(data.id)
        sessionIdRef.current = data.id
        setGameState(data.current_state as TState | null)
        setRestoredTime(data.time_elapsed ?? 0)
      }
      setIsLoading(false)
    })()

    return () => {
      cancelled = true
    }
  }, [mode, user, gameType, supabase])

  // ── PvP Initialization ──
  useEffect(() => {
    if (mode !== 'pvp' || !matchId) return
    if (!user) return

    let cancelled = false

    async function loadAndSubscribe() {
      if (!user || !matchId) return
      const { data: match, error: fetchError } = await supabase
        .from('pvp_matches')
        .select('*')
        .eq('id', matchId)
        .maybeSingle()

      if (fetchError || !match) {
        if (!cancelled) {
          setError(`Match not found: ${fetchError?.message || 'Unknown error'}`)
          setIsLoading(false)
        }
        return
      }

      if (cancelled) return

      const myIsPlayer1 = match.player_1 === user.id
      setIsPlayer1(myIsPlayer1)
      roomCodeRef.current = match.room_code

      const boardState = match.board_state as TState & { timeLimit?: number } | null
      if (boardState) {
        setGameState(boardState)
      } else {
        setError('Game data missing.')
        setIsLoading(false)
        return
      }
      
      if (match.round_scores) {
        setRoundScoresState(match.round_scores as unknown as RoundScores)
      }

      if (match.status === 'finished') {
        setMatchResultState(match.winner_id === user.id ? 'victory' : 'defeat')
      } else if (match.status === 'draw') {
        setMatchResultState('draw')
      }

      const opponentId = myIsPlayer1 ? match.player_2 : match.player_1
      if (opponentId) {
        const { data: oppProfile } = await supabase
          .from('users')
          .select('display_name')
          .eq('id', opponentId)
          .single()
        const name = oppProfile?.display_name || 'Opponent'
        setOpponent({
          userId: opponentId,
          displayName: name,
          avatarInitial: name[0].toUpperCase(),
        })
      }

      const { data: myProfile } = await supabase
        .from('users')
        .select('display_name')
        .eq('id', user.id)
        .single()
      setMyDisplayName(myProfile?.display_name || user.email?.split('@')[0] || 'You')

      if (match.started_at) {
        const matchTimeLimit = boardState.timeLimit || PVP_TIME_LIMIT_DEFAULT
        // 3 seconds countdown offset
        const elapsedSecs = Math.max(0, Math.floor((Date.now() - new Date(match.started_at).getTime()) / 1000) - 3)
        const remaining = Math.max(0, matchTimeLimit - elapsedSecs)
        setSecondsLeft(remaining)
        if (matchTimeLimit > 0 && !match.status.includes('finished') && match.status !== 'draw') {
          timerRef.current = setInterval(() => {
            if (countdownRef.current !== null) return // don't tick during countdown
            if (matchResultRef.current !== null || roundResultRef.current !== null) return // don't tick when round is over
            
            setSecondsLeft((s) => {
              if (s <= 1) {
                if (timerRef.current) clearInterval(timerRef.current)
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

      const matchChannel = supabase.channel(`match:${matchId}`)
      matchChannel
        .on('broadcast', { event: 'round_win' }, ({ payload }) => {
          if (payload.winnerId !== user.id && matchResultRef.current === null) {
            setOpponentStatus('finished')
            setRoundResultState('defeat')
            if (payload.isMatchWin) {
              if (timerRef.current) clearInterval(timerRef.current)
              setMatchResultState('defeat')
            }
            
            // Sync local score state
            if (roundScoresRef.current) {
               const newScores = {
                 ...roundScoresRef.current.scores,
                 [payload.winnerId]: (roundScoresRef.current.scores[payload.winnerId] || 0) + 1
               }
               setRoundScoresState({ ...roundScoresRef.current, scores: newScores })
            }
          }
        })
        .on('broadcast', { event: 'round_draw' }, ({ payload }) => {
          if (matchResultRef.current === null) {
            setRoundResultState('draw')
            if (payload.isMatchDraw) {
              if (timerRef.current) clearInterval(timerRef.current)
              setMatchResultState('draw')
            }
          }
        })
        .on('broadcast', { event: 'next_round_start' }, ({ payload }) => {
           // A new round begins
           setRoundResultState(null)
           setOpponentStatus('solving')
           setGameState(payload.boardState)
           hasWonRef.current = false
           
           if (roundScoresRef.current) {
             setRoundScoresState({
               ...roundScoresRef.current,
               currentRound: payload.newCurrentRound,
               readyForNext: {}
             })
           }
           
           // Reset timer to original limit
           const limit = payload.boardState.timeLimit || PVP_TIME_LIMIT_DEFAULT
           setSecondsLeft(limit)
           
           // Trigger countdown
           setCountdown(3)
           countdownRef.current = 3
        })
        .on('broadcast', { event: 'do_rematch' }, () => {
           // Host triggered rematch
           if (roomCodeRef.current) {
             router.push(`/lobby/${roomCodeRef.current}`)
           }
        })
        .on('broadcast', { event: 'forfeit' }, ({ payload }) => {
          if (payload.forfeiterId !== user.id && matchResultRef.current === null) {
            setOpponentStatus('disconnected')
            // For now, if someone disconnects we just award match win
            setMatchResultState('victory')
          }
        })
        .subscribe()
      matchChannelRef.current = matchChannel

      const presenceChannel = supabase.channel(`match_presence:${matchId}`, {
        config: { presence: { key: user.id } },
      })
      
      presenceChannel
        .on('presence', { event: 'sync' }, () => {
           const state = presenceChannel.presenceState<PresenceMeta>()
           let oppReady = false
           for (const [uid, presences] of Object.entries(state)) {
             if (uid !== user.id) {
               const meta = presences[0]
               if (meta?.isReadyForNext) oppReady = true
             }
           }
           
           // Determine if host needs to start next round
           const myMeta = state[user.id]?.[0]
           const iAmReady = myMeta?.isReadyForNext
           
           if (myIsPlayer1 && oppReady && iAmReady && roundResultRef.current !== null && matchResultRef.current === null) {
              // Both are ready! Host generates the next board.
              startNextRound()
           }
           
           // Same for rematch
           let oppRematch = false
           for (const [uid, presences] of Object.entries(state)) {
             if (uid !== user.id) {
               const meta = presences[0]
               if (meta?.wantsRematch) oppRematch = true
             }
           }
           
           if (myIsPlayer1 && oppRematch && myMeta?.wantsRematch && matchResultRef.current !== null) {
              matchChannel.send({ type: 'broadcast', event: 'do_rematch' })
              if (roomCodeRef.current) {
                router.push(`/lobby/${roomCodeRef.current}`)
              }
           }
        })
        .on('presence', { event: 'leave' }, ({ leftPresences }) => {
          const currentState = presenceChannel.presenceState<PresenceMeta>()
          for (const p of leftPresences as unknown as Array<{ userId: string }>) {
            const isFullyDisconnected = !currentState[p.userId] || currentState[p.userId].length === 0
            if (isFullyDisconnected && p.userId !== user.id && matchResultRef.current === null) {
              setOpponentStatus('disconnected')
              matchChannel.send({
                type: 'broadcast',
                event: 'forfeit',
                payload: { forfeiterId: p.userId },
              })
              setMatchResultState('victory')
            }
          }
        })
        .subscribe(async (status) => {
          if (status === 'SUBSCRIBED') {
            await presenceChannel.track({ userId: user.id, isReadyForNext: false, wantsRematch: false })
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
  }, [user?.id, matchId, mode])

  // ── Flush Solo on unmount ──
  useEffect(() => {
    if (mode !== 'solo') return
    return () => {
      if (debounceTimer.current) clearTimeout(debounceTimer.current)
      if (user && sessionIdRef.current && pendingState.current) {
        void supabase
          .from('game_sessions')
          .update({
            current_state: pendingState.current as unknown as Json,
            time_elapsed: pendingTime.current,
          })
          .eq('id', sessionIdRef.current)
      }
    }
  }, [mode, user, supabase])

  // ── Host logic for next round ──
  async function startNextRound() {
    if (!roundScoresRef.current || !matchId) return
    const nextRoundIndex = roundScoresRef.current.currentRound
    
    const formatN = roundScoresRef.current.format || 1
    const requiredToWin = Math.floor(formatN / 2) + 1
    
    const scores = roundScoresRef.current.scores
    const myScore = scores[user?.id || ''] || 0
    const oppId = Object.keys(scores).find(id => id !== user?.id)
    const oppScore = oppId ? (scores[oppId] || 0) : 0
    
    // 1. Correctly count the wins required for BO3
    const hasWinner = myScore >= requiredToWin || oppScore >= requiredToWin
    const matchWinner = myScore > oppScore ? user.id : (myScore < oppScore && oppId ? oppId : null)

    // Check if match is already over before starting next round
    if (hasWinner || nextRoundIndex >= formatN) {
      if (!user) return
      
      if (matchWinner === user.id) {
         setMatchResultState('victory')
      } else if (matchWinner === oppId) {
         setMatchResultState('defeat')
      } else {
         setMatchResultState('draw')
      }
      
      await supabase.from('pvp_matches').update({
        status: 'finished',
        winner_id: matchWinner,
        finished_at: new Date().toISOString()
      }).eq('id', matchId)
      
      return
    }

    const gamesSeq = roundScoresRef.current.gamesSequence || []
    let nextGame = gamesSeq[nextRoundIndex]
    if (!nextGame) {
      const selectedGames = roundScoresRef.current.selectedGames || ['sudoku']
      nextGame = selectedGames[Math.floor(Math.random() * selectedGames.length)]
      gamesSeq.push(nextGame)
      roundScoresRef.current.gamesSequence = gamesSeq
    }
    
    // Default config assuming Medium diff
    // In a real app we'd save difficulty in pvp_matches, but for now we default to Medium
    // or we can extract difficulty from the current boardState if it was saved.
    // Let's assume timeLimit is constant from the first board.
    let nextBoardState: any
    // @ts-ignore
    const timeLimit = gameState?.timeLimit || PVP_TIME_LIMIT_DEFAULT
    
    if (nextGame === 'sudoku') {
      const { puzzle, solution } = generateSudoku('medium')
      nextBoardState = { puzzle, solution, timeLimit, gameType: nextGame }
    } else if (nextGame === 'minesweeper') {
      const diff = MINESWEEPER_DIFFS['medium']
      const board = generateMinesweeper(diff.rows, diff.cols, diff.mines, 0, 0)
      nextBoardState = { board, mines: diff.mines, timeLimit, gameType: nextGame }
    } else if (nextGame === 'shikaku') {
      const { grid, solutionRects } = generateShikaku(SHIKAKU_DIFFS['medium'].size)
      nextBoardState = { grid, solutionRects, rectangles: [], timeLimit, gameType: nextGame }
    } else if (nextGame === 'kakuro') {
      const state = generateKakuro('medium')
      nextBoardState = { ...state, timeLimit, gameType: nextGame }
    } else if (nextGame === 'water-sort') {
      const state = generateWaterSort('medium')
      nextBoardState = { ...state, timeLimit, gameType: nextGame }
    } else if (nextGame === 'queens') {
      const state = generateQueens('medium')
      nextBoardState = { ...state, timeLimit, gameType: nextGame }
    } else if (nextGame === 'pipes') {
      const state = generatePipes('medium')
      nextBoardState = { ...state, timeLimit, gameType: nextGame }
    } else if (nextGame === 'binairo') {
      const state = generateBinairo('medium')
      nextBoardState = { ...state, timeLimit, gameType: nextGame }
    } else {
      const { puzzle, solution } = generateSudoku('medium')
      nextBoardState = { puzzle, solution, timeLimit, gameType: 'sudoku' }
    }
    
    const newCurrentRound = nextRoundIndex + 1
    
    const newRoundScores = {
       ...roundScoresRef.current,
       currentRound: newCurrentRound,
       readyForNext: {}
    }
    
    // Broadcast immediately so guest loads it
    matchChannelRef.current?.send({
       type: 'broadcast',
       event: 'next_round_start',
       payload: { boardState: nextBoardState, newCurrentRound }
    })
    
    // Host also sets local
    setRoundResultState(null)
    hasWonRef.current = false
    setGameState(nextBoardState)
    setRoundScoresState(newRoundScores)
    setSecondsLeft(timeLimit)
    setCountdown(3)
    countdownRef.current = 3
    
    // Save to DB
    await supabase.from('pvp_matches').update({
       board_state: nextBoardState,
       round_scores: newRoundScores,
       game_type: nextBoardState.gameType,
       status: 'playing',
       started_at: new Date().toISOString()
    }).eq('id', matchId)
  }

  // ── Public Methods ──
  const updateState = useCallback(
    (newState: TState, timeElapsed: number = 0) => {
      // Don't allow moves during countdown or after match/round ends
      if (countdownRef.current !== null) return
      if (matchResultRef.current !== null || roundResultRef.current !== null) return
      
      setGameState(newState)

      if (mode === 'solo') {
        pendingState.current = newState
        pendingTime.current = timeElapsed

        if (!user || !sessionIdRef.current) return
        if (debounceTimer.current) clearTimeout(debounceTimer.current)
        debounceTimer.current = setTimeout(async () => {
          if (!sessionIdRef.current || !pendingState.current) return
          await supabase
            .from('game_sessions')
            .update({
              current_state: pendingState.current as unknown as Json,
              time_elapsed: pendingTime.current,
            })
            .eq('id', sessionIdRef.current)
        }, debounceMs)
      }
    },
    [mode, user, debounceMs, supabase]
  )

  const createSession = useCallback(
    async (state: TState) => {
      if (mode !== 'solo' || !user) return
      const { data, error } = await supabase
        .from('game_sessions')
        .insert({
          user_id: user.id,
          game_type: gameType,
          difficulty,
          current_state: state as unknown as Json,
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
    [mode, user, gameType, difficulty, supabase]
  )

  const markComplete = useCallback(
    async (timeElapsed: number) => {
      if (mode !== 'solo' || !user || !sessionIdRef.current) return
      const { data: existing } = await supabase
        .from('game_sessions')
        .select('personal_best')
        .eq('id', sessionIdRef.current)
        .single()

      const currentBest = existing?.personal_best ?? null
      const newBest = currentBest === null ? timeElapsed : Math.min(currentBest, timeElapsed)

      await supabase
        .from('game_sessions')
        .update({
          is_completed: true,
          time_elapsed: timeElapsed,
          personal_best: newBest,
        })
        .eq('id', sessionIdRef.current)
    },
    [mode, user, supabase]
  )

  const submitWin = useCallback(async () => {
    if (mode !== 'pvp') return
    if (hasWonRef.current || matchResultRef.current !== null || roundResultRef.current !== null) return
    await awardSelfWin()
  }, [mode, awardSelfWin])
  
  const toggleNextRoundReady = useCallback(async () => {
     if (mode !== 'pvp' || !presenceChannelRef.current) return
     const state = presenceChannelRef.current.presenceState<PresenceMeta>()
     const currentState = user?.id ? state[user.id]?.[0] : undefined
     const newReady = !(currentState?.isReadyForNext)
     
     // Optimistically set local roundScores ready state
     if (roundScoresRef.current && user) {
        setRoundScoresState({
           ...roundScoresRef.current,
           readyForNext: {
              ...roundScoresRef.current.readyForNext,
              [user.id]: newReady
           }
        })
     }
     
     await presenceChannelRef.current.track({
        ...currentState,
        isReadyForNext: newReady
     })
  }, [mode, user])
  
  const toggleRematch = useCallback(async () => {
     if (mode !== 'pvp' || !presenceChannelRef.current) return
     const state = presenceChannelRef.current.presenceState<PresenceMeta>()
     const currentState = user?.id ? state[user.id]?.[0] : undefined
     const newRematch = !(currentState?.wantsRematch)
     
     if (roundScoresRef.current && user) {
        setRoundScoresState({
           ...roundScoresRef.current,
           rematch: {
              ...roundScoresRef.current.rematch,
              [user.id]: newRematch
           }
        })
     }
     
     await presenceChannelRef.current.track({
        ...currentState,
        wantsRematch: newRematch
     })
  }, [mode, user])

  // Keep sessionIdRef updated
  useEffect(() => {
    sessionIdRef.current = sessionId
  }, [sessionId])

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
    
    submitWin,
    toggleNextRoundReady,
    toggleRematch,
  }
}
