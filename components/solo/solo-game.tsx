'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowRight, Bomb, Eye, RotateCcw, Trophy } from 'lucide-react'
import { useResultReveal } from '@/hooks/useResultReveal'
import { ConfirmModal } from '@/components/confirm-modal'
import { TutorialModal, useAutoTutorial } from '@/components/tutorial-modal'
import Link from 'next/link'
import { DIFFICULTIES, GAMES } from '@/lib/games'
import { useSearchParams } from 'next/navigation'
import { SudokuBoard, type Cell } from '@/components/solo/sudoku-board'
import { ToolButton } from '@/components/solo/tool-button'
import { NumPad } from '@/components/solo/num-pad'
import { useAuth } from '@/components/auth-provider'
import { useLanguage } from '@/components/language-provider'
import { useUserSettings } from '@/hooks/useUserSettings'
import { ConnectionError } from '@/components/connection-error'
import { useGameEngine } from '@/hooks/useGameEngine'
import {
  generatePuzzle,
  getConflicts,
  isBoardComplete,
  type SudokuGrid,
} from '@/lib/sudoku'
import { MinesweeperBoard } from '@/components/games/minesweeper-board'
import {
  DIFFICULTIES as MINESWEEPER_DIFFICULTIES,
  createEmptyBoard,
  generateBoard as generateMinesweeperBoard,
  revealCell,
  revealAllMines,
  checkWinCondition as checkMinesweeperWin,
  flagCell
} from '@/lib/minesweeper'
import { ShikakuBoard } from '@/components/games/shikaku-board'
import { generatePuzzle as generateShikaku, validateRectangles, DIFFICULTIES as SHIKAKU_DIFFICULTIES } from '@/lib/shikaku'
import { WaterSortBoard } from '@/components/games/watersort-board'
import { generateWaterSort } from '@/lib/watersort'
import { KakuroBoard } from '@/components/games/kakuro-board'
import { generateKakuro, checkKakuroWin, getKakuroConflicts } from '@/lib/kakuro'
import { QueensBoard } from '@/components/games/queens-board'
import { generateQueens, checkQueensWin, getQueensConflicts } from '@/lib/queens'
import { PipesBoard } from '@/components/games/pipes-board'
import { generatePipes, checkPipesWin, getPipesConflicts } from '@/lib/pipes'
import { BinairoBoard } from '@/components/games/binairo-board'
import { generateBinairo, checkBinairoWin } from '@/lib/binairo'
import { BridgesBoard } from '@/components/games/bridges-board'
import { generateBridges, checkBridgesWin } from '@/lib/bridges'
import { FutoshikiBoard } from '@/components/games/futoshiki-board'
import { generateFutoshiki, checkFutoshikiWin, getFutoshikiConflicts } from '@/lib/futoshiki'
import { LightUpBoard } from '@/components/solo/light-up-board'
import { generateLightUp, checkLightUpWin, getLightUpConflicts } from '@/lib/light-up'
import { ShiftMazeBoard } from '@/components/solo/shift-maze-board'
import { generateShiftMaze, checkShiftMazeWin } from '@/lib/shift-maze'
import { TentsAndTreesBoard } from '@/components/solo/tents-and-trees-board'
import { generateTentsAndTrees, checkTentsWin } from '@/lib/tents-and-trees'
import { FogLabyrinthBoard } from '@/components/solo/fog-labyrinth-board'
import { generateFogLabyrinth, checkFogLabyrinthWin } from '@/lib/fog-labyrinth'
import { GridPuzzleBoard } from '@/components/games/grid-puzzle-board'
import { buildGridPuzzle, gridWon, isGridGame } from '@/lib/grid-puzzles'
import { GlyphMatchBoard } from '@/components/games/glyph-match-board'
import { generateGlyphMatchBoard } from '@/lib/glyph-match'
// ── Inline SVG Icons (spec-compliant, no Lucide) ──────────────────────────────
function IconArrowLeft({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path d="M19 12H5M11 6l-6 6 6 6" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function IconUndo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 14 4 9l5-5" />
      <path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5v0a5.5 5.5 0 0 1-5.5 5.5H11" />
    </svg>
  )
}

function IconShuffle({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="16 3 21 3 21 8"></polyline>
      <line x1="4" y1="20" x2="21" y2="3"></line>
      <polyline points="21 16 21 21 16 21"></polyline>
      <line x1="15" y1="15" x2="21" y2="21"></line>
      <line x1="4" y1="4" x2="9" y2="9"></line>
    </svg>
  )
}

function IconClock({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.75" />
      <path d="M12 7v5l3 3" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function IconLoader({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path d="M12 3a9 9 0 1 0 9 9" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
    </svg>
  )
}

function IconPause({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <rect x="6" y="4" width="4" height="16" rx="1" fill="currentColor" opacity="0.9" />
      <rect x="14" y="4" width="4" height="16" rx="1" fill="currentColor" opacity="0.9" />
    </svg>
  )
}

function IconPlay({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M6 4.5l14 7.5-14 7.5V4.5Z" />
    </svg>
  )
}

function IconPlus({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
    </svg>
  )
}

function IconRotateCcw({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path d="M3 12a9 9 0 1 0 2.5-6.3L3 8" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M3 3v5h5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function IconEdit({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M18.5 2.5a2.12 2.12 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5Z" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

// ── Helpers ───────────────────────────────────────────────────────────────────
interface SoloGameProps {
  gameId?: string
}

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

// Only the clock needs to re-render as time passes. The engine reads the
// same elapsed value when a move is saved or a puzzle is completed.
function SoloTimer({ elapsed, running, hidden }: {
  elapsed: React.RefObject<number>
  running: boolean
  hidden: boolean
}) {
  const [seconds, setSeconds] = useState(() => elapsed.current)

  useEffect(() => {
    if (!running) return
    const startTime = performance.now()
    const initial = elapsed.current
    const timer = window.setInterval(() => {
      elapsed.current = initial + Math.round((performance.now() - startTime) / 1000)
      if (!hidden) setSeconds(elapsed.current)
    }, 1000)
    return () => window.clearInterval(timer)
  }, [elapsed, running, hidden])

  return (
    <div className="flex h-10 items-center gap-2 rounded-lg border border-border bg-card px-2.5 font-mono text-sm tabular-nums sm:px-3">
      <IconClock className="hidden size-4 text-muted-foreground sm:block" />
      {hidden ? '∞' : formatTime(seconds)}
    </div>
  )
}

function buildCells(puzzle: SudokuGrid, board: SudokuGrid, notes: Record<string, number[]>): Cell[][] {
  return puzzle.map((row, r) =>
    row.map((given, c) => ({
      value: board[r][c] === 0 ? null : board[r][c],
      given: given !== 0,
      notes: notes[`${r}-${c}`] || [],
    })),
  )
}

// ── All available solo game IDs ─────────────────────────────────────────────
// Used by the client-side randomizer to pick a surprise game on first load.
const ALL_SOLO_GAME_IDS = GAMES.map(game => game.id)

// ── Main Component ─────────────────────────────────────────────────────────────
export function SoloGame({ gameId = 'sudoku' }: SoloGameProps) {
  const { t } = useLanguage()
  const { settings } = useUserSettings()
  const searchParams = useSearchParams()
  const urlDifficulty = searchParams.get('difficulty')
  const difficulty = DIFFICULTIES.find(level => level === urlDifficulty) ?? 'Medium'

  const isPracticeMode = gameId === 'practice' || gameId === 'random'

  // ── Hydration-safe client randomizer ──────────────────────────────────────
  // We initialize with a safe fallback to prevent rendering invalid game components
  // before the client randomizer kicks in.
  const [clientGameId, setClientGameId] = useState<string>(isPracticeMode ? 'sudoku' : gameId)
  const hasRandomized = useRef(false)

  // Resolve the effective game ID: once the client has picked, use that;
  // fall back to the prop (which may be set explicitly by a URL-driven page).
  const effectiveGameId = clientGameId ?? gameId

  const {
    isLoading,
    error,
    flagMistake,
    gameState,
    updateState,
    createSession,
    restoredTime,
    markComplete,
  } = useGameEngine<any>({ mode: 'solo', gameType: effectiveGameId, difficulty })

  const { user } = useAuth()

  const [gameReady, setGameReady] = useState(false)
  const [paused, setPaused] = useState(false)
  const [gameSessionId, setGameSessionId] = useState(0)
  const [completed, setCompleted] = useState(false)
  const reveal = useResultReveal(completed, gameState?.hitMine ? 500 : 1050)
  const [review, setReview] = useState(false)

  // ── Modal state ────────────────────────────────────────────────────────────
  const [showResetConfirm, setShowResetConfirm] = useState(false)
  const [showTutorial, setShowTutorial] = useState(false)

  const [canUndo, setCanUndo] = useState(false)
  const undoActionRef = useRef<(() => void) | null>(null)

  const handleUndoStateChange = useCallback((canUndoNext: boolean, doUndo: () => void) => {
    setCanUndo(canUndoNext)
    undoActionRef.current = doUndo
  }, [])

  // Auto-open tutorial on first visit (reads localStorage after mount)
  useAutoTutorial(effectiveGameId, setShowTutorial)

  // Game-specific local state (for things not synced, or for UI)
  const [sudokuSelected, setSudokuSelected] = useState<{ row: number; col: number } | null>(null)
  const [notesMode, setNotesMode] = useState(false)
  const [notes, setNotes] = useState<Record<string, number[]>>({})

  // Stores the original starting state of the current puzzle so Reset can restore it
  const initialStateRef = useRef<any>(null)

  const secondsRef = useRef(0)

  const gameTitle = GAMES.find(game => game.id === effectiveGameId)?.title ?? effectiveGameId

  const handleNewGame = useCallback((targetGameId?: string) => {
    const activeGameId = targetGameId ?? effectiveGameId
    let initial
    const diffLower = difficulty.toLowerCase() as any
    if (isGridGame(activeGameId)) {
      initial = buildGridPuzzle(activeGameId, difficulty).state
    } else if (activeGameId === 'sudoku') {
      const { puzzle, solution } = generatePuzzle(diffLower)
      initial = { puzzle, board: puzzle.map((r) => [...r]), solution, gameType: 'sudoku' }
    } else if (activeGameId === 'minesweeper') {
      const { rows, cols, mines } = MINESWEEPER_DIFFICULTIES[diffLower as keyof typeof MINESWEEPER_DIFFICULTIES]
      initial = { board: createEmptyBoard(rows, cols), mines, isFirstClick: true, gameType: 'minesweeper', hitMine: false }
    } else if (activeGameId === 'shikaku') {
      const { size } = SHIKAKU_DIFFICULTIES[diffLower as keyof typeof SHIKAKU_DIFFICULTIES]
      const { grid, solutionRects } = generateShikaku(size)
      initial = { grid, rectangles: [], targetRectangles: solutionRects, gameType: 'shikaku' }
    } else if (activeGameId === 'water-sort') {
      initial = { ...generateWaterSort(difficulty), gameType: 'water-sort' }
    } else if (activeGameId === 'kakuro') {
      const state = generateKakuro(difficulty)
      initial = { ...state, gameType: 'kakuro' }
    } else if (activeGameId === 'queens') {
      const state = generateQueens(difficulty)
      initial = { ...state, gameType: 'queens' }
    } else if (activeGameId === 'pipes') {
      const state = generatePipes(difficulty)
      initial = { ...state, gameType: 'pipes' }
    } else if (activeGameId === 'binairo') {
      const state = generateBinairo(difficulty)
      initial = { ...state, gameType: 'binairo' }
    } else if (activeGameId === 'bridges') {
      const state = generateBridges(difficulty)
      initial = { ...state, gameType: 'bridges' }
    } else if (activeGameId === 'futoshiki') {
      const state = generateFutoshiki(difficulty)
      initial = { ...state, gameType: 'futoshiki' }
    } else if (activeGameId === 'light-up') {
      const state = generateLightUp(difficulty)
      initial = { ...state, gameType: 'light-up' }
    } else if (activeGameId === 'shift-maze') {
      const state = generateShiftMaze(difficulty)
      initial = { ...state, gameType: 'shift-maze' }
    } else if (activeGameId === 'tents-and-trees') {
      const state = generateTentsAndTrees(difficulty)
      initial = { ...state, gameType: 'tents-and-trees' }
    } else if (activeGameId === 'fog-labyrinth') {
      const state = generateFogLabyrinth(difficulty)
      initial = { ...state, gameType: 'fog-labyrinth' }
    } else if (activeGameId === 'glyph-match') {
      initial = generateGlyphMatchBoard(difficulty)
    }

    if (user) void createSession(initial)
    updateState(initial)
    initialStateRef.current = initial  // Capture initial state for Reset
    setGameReady(true)
    secondsRef.current = 0
    setSudokuSelected(null)
    setCompleted(false)
    setReview(false)
    setPaused(false)
    setNotes({})
    setNotesMode(false)
    setGameSessionId(id => id + 1)
  }, [effectiveGameId, user, createSession, updateState, difficulty])

  const handleNextRandomGame = useCallback(() => {
    const nextGames = ALL_SOLO_GAME_IDS.filter((g) => g !== effectiveGameId)
    const randomIndex = Math.floor(Math.random() * nextGames.length)
    const nextGame = nextGames[randomIndex]

    setClientGameId(nextGame)
    handleNewGame(nextGame)
  }, [effectiveGameId, handleNewGame])

  useEffect(() => {
    if (isPracticeMode && !hasRandomized.current) {
      hasRandomized.current = true
      handleNextRandomGame() // Pick a random game immediately on client mount
    } else if (!isPracticeMode) {
      setClientGameId(gameId)
    }
  }, [isPracticeMode, gameId, handleNextRandomGame])

  useEffect(() => {
    if (isLoading || error) return

    if (gameState) {
      initialStateRef.current = gameState  // Capture restored state for Reset
      setGameReady(true)
      secondsRef.current = restoredTime
    } else {
      handleNewGame()
    }
  }, [isLoading]) // eslint-disable-line react-hooks/exhaustive-deps

  const handleReset = () => {
    setShowResetConfirm(false)
    if (effectiveGameId === 'minesweeper') {
      handleNewGame()
      return
    }
    let initial = initialStateRef.current
    if (isGridGame(effectiveGameId)) {
      initial = { ...gameState, board: gameState.initial, steps: 0 }
    } else if (effectiveGameId === 'sudoku') {
      initial = { ...gameState, board: gameState.puzzle.map((row: number[]) => [...row]) }
    } else if (effectiveGameId === 'shikaku') {
      initial = { ...gameState, rectangles: [] }
    }
    if (!initial) return
    flagMistake()
    updateState(initial, 0)
    secondsRef.current = 0
    setNotes({})
    setNotesMode(false)
    setSudokuSelected(null)
    // Reset board-local selections, pending flips and undo stacks as well.
    setGameSessionId(id => id + 1)
  }

  const handleSudokuInput = useCallback(
    (value: number | null) => {
      const isSudoku = gameState?.gameType === 'sudoku' || !gameState?.gameType
      if (!sudokuSelected || paused || completed || !gameState || !isSudoku) return
      const { row, col } = sudokuSelected

      const puzzle = gameState.puzzle
      const board = gameState.board || puzzle
      if (puzzle[row][col] !== 0) return // given cell

      if (notesMode && board[row][col] === 0 && value !== null) {
        const key = `${row}-${col}`
        const cellNotes = notes[key] || []
        if (cellNotes.includes(value)) {
          setNotes((prev) => ({ ...prev, [key]: cellNotes.filter((n) => n !== value) }))
        } else {
          setNotes((prev) => ({ ...prev, [key]: [...cellNotes, value].sort() }))
        }
        return
      }

      if (board[row][col] === (value ?? 0)) return

      const nextBoard = board.map((r: number[]) => [...r])
      nextBoard[row][col] = value ?? 0
      updateState({ ...gameState, board: nextBoard }, secondsRef.current)

      if (isBoardComplete(nextBoard)) {
        setCompleted(true)
        if (user) void markComplete(secondsRef.current)
      }
    },
    [sudokuSelected, paused, completed, gameState, updateState, user, markComplete, notesMode, notes]
  )

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (paused || completed || showTutorial || showResetConfirm || effectiveGameId !== 'sudoku') return
      if (e.key >= '1' && e.key <= '9') handleSudokuInput(Number(e.key))
      else if (e.key === 'n' || e.key === 'N') setNotesMode(m => !m)
      else if (e.key === 'Backspace' || e.key === 'Delete' || e.key === '0') handleSudokuInput(null)
      else if (e.key.startsWith('Arrow') && sudokuSelected) {
        e.preventDefault()
        const { row, col } = sudokuSelected
        if (e.key === 'ArrowUp' && row > 0) setSudokuSelected({ row: row - 1, col })
        if (e.key === 'ArrowDown' && row < 8) setSudokuSelected({ row: row + 1, col })
        if (e.key === 'ArrowLeft' && col > 0) setSudokuSelected({ row, col: col - 1 })
        if (e.key === 'ArrowRight' && col < 8) setSudokuSelected({ row, col: col + 1 })
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [handleSudokuInput, paused, completed, effectiveGameId, sudokuSelected, showTutorial, showResetConfirm])


  // Strict check to prevent State Bleeding during hot-swaps
  const isStateMatching = () => {
    if (!gameState) return false;

    // 1. Strict gameType match
    if (gameState.gameType) {
      return gameState.gameType === effectiveGameId;
    }

    // 2. Structural fallback for legacy saves
    switch (effectiveGameId) {
      case 'sudoku': return !!gameState.puzzle;
      case 'minesweeper': return gameState.mines !== undefined;
      case 'shikaku': return !!gameState.rectangles;
      case 'water-sort': return Array.isArray(gameState) || !!gameState.tubes;
      default:
        // Let other games pass to avoid infinite loading
        return true;
    }
  }

  if (error) return <ConnectionError message={error} />

  if (isLoading || !gameReady || !gameState || !isStateMatching()) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-background text-foreground">
        <IconLoader className="h-8 w-8 animate-spin text-muted-foreground" />
        <p className="mt-3 text-sm text-muted-foreground">
          {isLoading ? t('solo.resumingSession') : t('solo.generatingPuzzle')}
        </p>
      </div>
    )
  }

  const inputBlocked = paused || completed || showTutorial || showResetConfirm
  let boardComponent = null
  let tip = ''
  let conflictCount = 0
  const hasUndo = isGridGame(effectiveGameId) || ['queens', 'binairo', 'futoshiki', 'light-up', 'tents-and-trees'].includes(effectiveGameId)

  const isSudoku = effectiveGameId === 'sudoku' && (!gameState.gameType || gameState.gameType === 'sudoku')

  if (isSudoku) {
    const cells = buildCells(gameState.puzzle, gameState.board || gameState.puzzle, notes)
    const conflicts = getConflicts(gameState.board || gameState.puzzle)

    boardComponent = (
      <SudokuBoard
        board={cells}
        selected={sudokuSelected}
        conflicts={conflicts}
        onSelect={(row, col) => {
          if (!paused && !completed) setSudokuSelected({ row, col })
        }}
      />
    )

    conflictCount = conflicts.size
  } else if (effectiveGameId === 'minesweeper' && (!gameState.gameType || gameState.gameType === 'minesweeper')) {
    boardComponent = (
      <MinesweeperBoard
        board={gameState.board}
        totalMines={gameState.mines}
        disabled={inputBlocked}
        onReveal={(r, c) => {
          if (paused || completed) return
          let currentBoard = gameState.board
          if (gameState.isFirstClick) {
            const diffLower = difficulty.toLowerCase() as keyof typeof MINESWEEPER_DIFFICULTIES
            const { rows, cols } = MINESWEEPER_DIFFICULTIES[diffLower]
            currentBoard = generateMinesweeperBoard(rows, cols, gameState.mines, r, c)
          }
          const { board: newBoard, hitMine } = revealCell(currentBoard, r, c)
          const newState = { ...gameState, board: newBoard, isFirstClick: false, hitMine }

          if (hitMine) {
            newState.board = revealAllMines(newBoard)
            updateState(newState, secondsRef.current)
            setCompleted(true) // Game over (lost)
            if (user) void markComplete(secondsRef.current, false)
          } else {
            updateState(newState, secondsRef.current)
            if (checkMinesweeperWin(newBoard)) {
              setCompleted(true)
              if (user) void markComplete(secondsRef.current)
            }
          }
        }}
        onFlag={(r, c) => {
          if (paused || completed) return
          const newBoard = flagCell(gameState.board, r, c)
          updateState({ ...gameState, board: newBoard }, secondsRef.current)
        }}
      />
    )

    tip = t('tips.minesweeper')
  } else if (effectiveGameId === 'shikaku' && (!gameState.gameType || gameState.gameType === 'shikaku')) {
    boardComponent = (
      <ShikakuBoard
        grid={gameState.grid}
        rectangles={gameState.rectangles}
        disabled={inputBlocked}
        onRectanglesChange={(newRects) => {
          if (paused || completed) return
          updateState({ ...gameState, rectangles: newRects }, secondsRef.current)
          if (validateRectangles(gameState.grid, newRects)) {
            setCompleted(true)
            if (user) void markComplete(secondsRef.current)
          }
        }}
      />
    )

    tip = t('tips.shikaku')
  } else if (effectiveGameId === 'water-sort' && (!gameState.gameType || gameState.gameType === 'water-sort')) {
    const waterSortState = Array.isArray(gameState) ? { tubes: gameState, capacity: 4, gameType: 'water-sort' } : gameState;

    if (waterSortState && waterSortState.tubes) {
      boardComponent = (
        <WaterSortBoard
          state={waterSortState}
          onStateChange={(newState) => updateState(newState, secondsRef.current)}
          onWin={() => {
            setCompleted(true)
            if (user) void markComplete(secondsRef.current)
          }}
          disabled={inputBlocked}
        />
      )
    }

    tip = t('tips.waterSort')
  } else if (effectiveGameId === 'kakuro' && (!gameState.gameType || gameState.gameType === 'kakuro')) {
    const conflicts = getKakuroConflicts(gameState.grid)

    boardComponent = (
      <KakuroBoard
        onUndo={flagMistake}
        state={gameState}
        notesMode={notesMode}
        onToggleNotes={() => setNotesMode(m => !m)}
        onStateChange={(newState) => {
          updateState(newState, secondsRef.current)
          if (checkKakuroWin(newState.grid)) {
            setCompleted(true)
            if (user) void markComplete(secondsRef.current)
          }
        }}
        disabled={inputBlocked}
      />
    )

    conflictCount = conflicts.size
    tip = t('tips.kakuro')
  } else if (effectiveGameId === 'queens' && (!gameState.gameType || gameState.gameType === 'queens')) {
    const conflicts = getQueensConflicts(gameState)
    boardComponent = (
      <QueensBoard
        state={gameState}
        onStateChange={(newState) => {
          updateState(newState, secondsRef.current)
          if (checkQueensWin(newState)) {
            setCompleted(true)
            if (user) void markComplete(secondsRef.current)
          }
        }}
        disabled={inputBlocked}
        onUndoStateChange={handleUndoStateChange}
      />
    )
    conflictCount = conflicts.size
    tip = t('tips.queens').replace('{n}', gameState.width)
  } else if (effectiveGameId === 'pipes' && (!gameState.gameType || gameState.gameType === 'pipes')) {
    // Backward compatibility for old Pipes state
    let safeState = gameState
    if (safeState.grid?.[0]?.[0] && 'top' in safeState.grid[0][0]) {
      safeState = {
        ...safeState,
        grid: safeState.grid.map((row: any[], r: number) => row.map((cell: any, c: number) => ({
          id: `${r}-${c}`,
          baseTop: cell.top,
          baseRight: cell.right,
          baseBottom: cell.bottom,
          baseLeft: cell.left,
          rotation: 0
        })))
      }
    }

    const conflicts = getPipesConflicts(safeState)
    boardComponent = (
      <PipesBoard
        state={safeState}
        onStateChange={(newState) => {
          updateState(newState, secondsRef.current)
          if (checkPipesWin(newState)) {
            setCompleted(true)
            if (user) void markComplete(secondsRef.current)
          }
        }}
        disabled={inputBlocked}
      />
    )
    conflictCount = conflicts.size
    tip = t('tips.pipes')
  } else if (effectiveGameId === 'binairo' && (!gameState.gameType || gameState.gameType === 'binairo')) {
    boardComponent = (
      <BinairoBoard
        state={gameState}
        onStateChange={(newState) => {
          updateState(newState, secondsRef.current)
          if (checkBinairoWin(newState)) {
            setCompleted(true)
            if (user) void markComplete(secondsRef.current)
          }
        }}
        disabled={inputBlocked}
        onUndoStateChange={handleUndoStateChange}
      />
    )
    tip = t('tips.binairo')
  } else if (effectiveGameId === 'bridges' && (!gameState.gameType || gameState.gameType === 'bridges')) {
    boardComponent = (
      <BridgesBoard
        state={gameState}
        onStateChange={(newState) => {
          updateState(newState, secondsRef.current)
          if (checkBridgesWin(newState)) {
            setCompleted(true)
            if (user) void markComplete(secondsRef.current)
          }
        }}
        disabled={inputBlocked}
      />
    )
    tip = t('tips.bridges')
  } else if (effectiveGameId === 'futoshiki' && (!gameState.gameType || gameState.gameType === 'futoshiki')) {
    boardComponent = (
      <FutoshikiBoard
        state={gameState}
        onStateChange={(newState) => {
          updateState(newState, secondsRef.current)
          if (checkFutoshikiWin(newState)) {
            setCompleted(true)
            if (user) void markComplete(secondsRef.current)
          }
        }}
        disabled={inputBlocked}
        onUndoStateChange={handleUndoStateChange}
      />
    )
    const futoshikiConflicts = getFutoshikiConflicts(gameState)
    conflictCount = futoshikiConflicts.size
    tip = t('tips.futoshiki')
  } else if (effectiveGameId === 'light-up' && (!gameState.gameType || gameState.gameType === 'light-up')) {
    const litUpConflicts = getLightUpConflicts(gameState)

    boardComponent = (
      <LightUpBoard
        state={gameState}
        onStateChange={(newState) => {
          updateState(newState, secondsRef.current)
          if (checkLightUpWin(newState)) {
            setCompleted(true)
            if (user) void markComplete(secondsRef.current)
          }
        }}
        disabled={inputBlocked}
        onUndoStateChange={handleUndoStateChange}
      />
    )
    conflictCount = litUpConflicts.size
    tip = t('tips.lightUp')
  } else if (effectiveGameId === 'shift-maze' && (!gameState.gameType || gameState.gameType === 'shift-maze')) {
    boardComponent = (
      <ShiftMazeBoard
        state={gameState}
        onStateChange={(newState) => {
          updateState(newState, secondsRef.current)
          if (checkShiftMazeWin(newState)) {
            setCompleted(true)
            if (user) void markComplete(secondsRef.current)
          }
        }}
        disabled={inputBlocked}
      />
    )
    tip = t('tips.shiftMaze')
  } else if (effectiveGameId === 'tents-and-trees' && (!gameState.gameType || gameState.gameType === 'tents-and-trees')) {
    boardComponent = (
      <TentsAndTreesBoard
        state={gameState}
        onStateChange={(newState) => {
          updateState(newState, secondsRef.current)
          if (checkTentsWin(newState)) {
            setCompleted(true)
            if (user) void markComplete(secondsRef.current)
          }
        }}
        disabled={inputBlocked}
        onUndoStateChange={handleUndoStateChange}
      />
    )
    tip = t('tips.tentsAndTrees')
  } else if (effectiveGameId === 'fog-labyrinth' && (!gameState.gameType || gameState.gameType === 'fog-labyrinth')) {
    boardComponent = (
      <FogLabyrinthBoard
        state={gameState}
        onStateChange={(newState) => {
          updateState(newState, secondsRef.current)
          if (checkFogLabyrinthWin(newState)) {
            setCompleted(true)
            if (user) void markComplete(secondsRef.current)
          }
        }}
        disabled={inputBlocked}
      />
    )
    tip = t('tips.fogLabyrinth')
  } else if (effectiveGameId === 'glyph-match' && gameState.gameType === 'glyph-match') {
    boardComponent = (
      <GlyphMatchBoard
        state={gameState}
        onStateChange={(newState) => {
          updateState(newState, secondsRef.current)
          if (newState.isComplete) {
            setCompleted(true)
            if (user) void markComplete(secondsRef.current)
          }
        }}
        disabled={inputBlocked}
      />
    )
    tip = t('tips.glyphMatch')
  } else if (isGridGame(effectiveGameId)) {
    boardComponent = (
      <GridPuzzleBoard
        state={gameState}
        disabled={inputBlocked}
        onUndoStateChange={handleUndoStateChange}
        onStateChange={next => {
          updateState(next, secondsRef.current)
          if (gridWon(next)) {
            setCompleted(true)
            if (user) void markComplete(secondsRef.current)
          }
        }}
      />
    )
    tip = t(`tips.${effectiveGameId}`)
  }

  return (
    <div className="solo-game flex min-h-dvh flex-col bg-background text-foreground">
      <header className="flex items-center gap-2 border-b border-border bg-card/50 px-3 py-3 sm:grid sm:grid-cols-[1fr_auto_1fr] sm:gap-4 sm:px-6">
        <Link
          href="/"
          aria-label={t('solo.backToCatalog')}
          className="flex size-10 shrink-0 items-center justify-center gap-2 rounded-lg text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 sm:w-fit sm:px-3"
        >
          <IconArrowLeft className="size-5" />
          <span className="hidden sm:inline">{t('solo.backToCatalog')}</span>
        </Link>

        <div className="flex min-w-0 flex-1 flex-col gap-1 sm:items-center">
          <h1 className="font-sans text-base font-bold leading-tight tracking-tight sm:text-xl">{gameTitle}</h1>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span>{t(`lobby.difficulty.${difficulty.toLowerCase()}`)}</span>
            {user && <span className="hidden sm:inline">· {t('solo.autoSaving')}</span>}
          </div>
        </div>

        <div className="flex items-center justify-end gap-2">
          <button
            type="button"
            id="tutorial-help-button"
            aria-label={t('tutorial.howToPlay').replace('{game}', gameTitle)}
            title={t('tutorial.howToPlay').replace('{game}', gameTitle)}
            onClick={() => setShowTutorial(true)}
            className="flex size-10 items-center justify-center rounded-lg border border-border bg-card text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2"
          >
            <svg viewBox="0 0 24 24" fill="none" className="size-5" aria-hidden="true">
              <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.75" />
              <path d="M12 17v-1" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              <path d="M12 13.5c0-1.5 2.5-1.5 2.5-3.5a2.5 2.5 0 0 0-5 0" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
            </svg>
          </button>
          <SoloTimer
            key={gameSessionId}
            elapsed={secondsRef}
            running={!paused && !completed && !showTutorial}
            hidden={settings.hideTimer}
          />
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-3 py-5 select-none sm:px-6 sm:py-8">
        <div className="flex w-full max-w-7xl flex-col items-center justify-center gap-5 lg:flex-row lg:items-start lg:gap-8">
          <div className="relative min-w-0 max-w-full">
            <div key={gameSessionId} className="max-w-full" data-finished={completed} inert={paused || completed}>
              {boardComponent}
            </div>

            {paused && !completed && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 rounded-lg border border-border bg-background/95 backdrop-blur-md z-10">
                <IconPause className="h-8 w-8 text-foreground" />
                <p className="text-sm text-muted-foreground">{t('solo.gamePaused')}</p>
                <button
                  type="button"
                  onClick={() => setPaused(false)}
                  className="flex items-center gap-2 rounded-lg border border-border bg-card px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-white/5"
                >
                  <IconPlay className="h-4 w-4" />
                  {t('game.resume')}
                </button>
              </div>
            )}

            {reveal && (review ? (
              <div className="mt-3 flex justify-center">
                <button type="button" className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground"
                  onClick={() => setReview(false)}>
                  <Trophy size={16}/>{t('solo.showResult')}
                </button>
              </div>
            ) : (
              <div className="result-veil absolute inset-0 z-10 flex items-center justify-center rounded-2xl bg-background/35 backdrop-blur-[2px]">
                <section aria-labelledby="solo-outcome" className="result-drop flex w-[min(310px,82vw)] shrink-0 flex-col items-center gap-4 rounded-3xl border border-border bg-card px-5 py-5 text-center shadow-[0_16px_56px_-12px_rgba(20,25,30,.28)]">
                  <div className="flex flex-col items-center gap-2">
                    {gameState.hitMine
                      ? <Bomb size={30} className="text-rose-500" />
                      : <span className="grid size-12 place-items-center rounded-2xl bg-amber-400/15 text-amber-600 ring-1 ring-amber-500/25 dark:text-amber-300"><Trophy size={26}/></span>}
                    <h2 id="solo-outcome" role="status" className="text-xl font-bold tracking-tight">
                      {gameState.hitMine ? t('solo.gameOver') : t('solo.puzzleComplete')}
                    </h2>
                    <p className="text-xs text-muted-foreground">{gameTitle} · {t(`lobby.difficulty.${difficulty.toLowerCase()}`)}</p>
                  </div>
                  <dl className="flex w-full divide-x divide-border rounded-xl bg-muted/65 py-2.5">
                    <div className="flex-1">
                      <dt className="text-xs text-muted-foreground">{t('solo.timeElapsed')}</dt>
                      <dd className="mt-0.5 font-mono text-xl tabular-nums">{formatTime(secondsRef.current)}</dd>
                    </div>
                    {isGridGame(effectiveGameId) && <div className="flex-1">
                      <dt className="text-xs text-muted-foreground">{t('solo.moveCount')}</dt>
                      <dd className="mt-0.5 font-mono text-xl tabular-nums">{gameState.steps}</dd>
                    </div>}
                  </dl>
                  <div className="flex w-full flex-col gap-2">
                    {isPracticeMode && (
                      <button type="button" onClick={handleNextRandomGame}
                        className="flex min-h-11 items-center justify-center gap-2 rounded-xl border text-sm font-semibold hover:bg-muted">
                        {t('solo.nextRandomGame')} <ArrowRight size={16}/>
                      </button>
                    )}
                    <button type="button" onClick={() => handleNewGame()}
                      className="flex min-h-11 items-center justify-center gap-2 rounded-xl bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90">
                      <RotateCcw size={16}/>{t('solo.newGameWithId').replace('{game}', gameTitle)}
                    </button>
                    <button type="button" onClick={() => setReview(true)}
                      className="flex min-h-8 items-center justify-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground">
                      <Eye size={16}/>{t('solo.viewBoard')}
                    </button>
                  </div>
                </section>
              </div>
            ))}
          </div>

          <aside className="flex w-full max-w-md shrink-0 flex-col gap-4 rounded-xl border border-border bg-card/60 p-3 sm:p-4 lg:w-64">
            <div className="flex min-h-5 items-center justify-between gap-2">
              <h2 className="font-sans text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                {t('solo.tools')}
              </h2>
              <span role="status" className="text-xs font-semibold text-pastel-red-fg">
                {!!conflictCount && !completed && (
                  <span className="rounded-md bg-pastel-red px-2 py-1">
                    {t(effectiveGameId === 'pipes' ? 'solo.openEnds' : 'solo.conflicts').replace('{n}', conflictCount)}
                  </span>
                )}
              </span>
            </div>
            <div className={isSudoku ? 'grid grid-cols-2 items-start gap-3 lg:grid-cols-1' : ''}>
              {isSudoku && (
                <NumPad
                  onInput={handleSudokuInput}
                  onErase={() => handleSudokuInput(null)}
                  disabled={paused || completed}
                />
              )}
              <div className={isSudoku ? 'grid gap-2' : 'grid grid-cols-2 gap-2 max-lg:[&>button:last-child:nth-child(odd)]:col-span-2 lg:grid-cols-1'}>
                <ToolButton
                  icon={paused ? IconPlay : IconPause}
                  label={paused ? t('game.resume') : t('game.pause')}
                  active={paused}
                  disabled={completed}
                  onClick={() => setPaused(p => !p)}
                />
                {hasUndo && (
                  <ToolButton
                    icon={IconUndo}
                    label={t('game.undo')}
                    onClick={() => { flagMistake(); undoActionRef.current?.() }}
                    disabled={paused || completed || !canUndo}
                  />
                )}
                {effectiveGameId !== 'glyph-match' && (
                  <ToolButton
                    icon={IconRotateCcw}
                    label={t('game.reset')}
                    onClick={() => setShowResetConfirm(true)}
                    disabled={paused || completed}
                  />
                )}
                <ToolButton
                  icon={IconPlus}
                  label={t('game.newGame')}
                  onClick={() => handleNewGame()}
                  disabled={paused || completed}
                />
                {isSudoku && (
                  <ToolButton
                    icon={IconEdit}
                    label={t('game.notes')}
                    active={notesMode}
                    disabled={paused || completed}
                    onClick={() => setNotesMode(m => !m)}
                  />
                )}
                {isPracticeMode && (
                  <ToolButton
                    icon={IconShuffle}
                    label={t('game.newRandomGame')}
                    onClick={handleNextRandomGame}
                    disabled={paused || completed}
                  />
                )}
              </div>
            </div>
            {tip && <p className="border-t border-border pt-3 text-sm leading-relaxed text-foreground/75">{tip}</p>}
          </aside>
        </div>
      </main>

      <footer className="hidden border-t border-border px-6 py-4 sm:block">
        <p className="text-xs text-muted-foreground">
          {t('solo.footerDesc')}
        </p>
      </footer>

      {/* ── Reset Confirmation Modal ─────────────────────────────────────── */}
      <ConfirmModal
        open={showResetConfirm}
        title={t('solo.resetConfirmTitle')}
        description={t('solo.resetConfirmDesc')}
        confirmLabel={t('solo.resetConfirmYes')}
        cancelLabel={t('solo.resetConfirmNo')}
        onConfirm={handleReset}
        onCancel={() => setShowResetConfirm(false)}
      />

      {/* ── Tutorial Modal ───────────────────────────────────────────────── */}
      <TutorialModal
        gameId={effectiveGameId}
        open={showTutorial}
        onClose={() => setShowTutorial(false)}
      />
    </div>
  )
}
