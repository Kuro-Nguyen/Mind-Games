'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ConfirmModal } from '@/components/confirm-modal'
import { TutorialModal, useAutoTutorial } from '@/components/tutorial-modal'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { SudokuBoard, type Cell } from '@/components/solo/sudoku-board'
import { ToolButton } from '@/components/solo/tool-button'
import { NumPad } from '@/components/solo/num-pad'
import { useAuth } from '@/components/auth-provider'
import { useLanguage } from '@/components/language-provider'
import { useUserSettings } from '@/hooks/useUserSettings'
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
import { generateBridges, checkBridgesWin, getBridgesConflicts } from '@/lib/bridges'
import { FutoshikiBoard } from '@/components/games/futoshiki-board'
import { generateFutoshiki, checkFutoshikiWin, getFutoshikiConflicts } from '@/lib/futoshiki'
import { LightUpBoard } from '@/components/solo/light-up-board'
import { generateLightUp, checkLightUpWin, getLightUpConflicts, applyIllumination } from '@/lib/light-up'
import { ShiftMazeBoard } from '@/components/solo/shift-maze-board'
import { generateShiftMaze, checkShiftMazeWin } from '@/lib/shift-maze'
import { TentsAndTreesBoard } from '@/components/solo/tents-and-trees-board'
import { generateTentsAndTrees, checkTentsWin } from '@/lib/tents-and-trees'
import { FogLabyrinthBoard } from '@/components/solo/fog-labyrinth-board'
import { generateFogLabyrinth, checkFogLabyrinthWin } from '@/lib/fog-labyrinth'
import { GlyphMatchBoard } from '@/components/games/glyph-match-board'
import { generateGlyphMatchBoard, checkGlyphMatchWin } from '@/lib/glyph-match'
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

function IconCheckCircle({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.5" />
      <path d="M8 12.5l3 3 5-5.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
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
const SPOOKY_RULES: Record<string, { en: string; vi: string }> = {
  'water-sort': {
    en: "Only the top layer of liquid is visible. Colors beneath are hidden until exposed.",
    vi: "Chỉ lớp nước trên cùng hiển thị màu. Các lớp bên dưới bị ẩn cho đến khi được lật mở."
  },
  'queens': {
    en: "Queens cannot be placed on or adjacent (even diagonally) to the Garlic cells.",
    vi: "Không được đặt Hoàng hậu lên hoặc sát cạnh (kể cả chéo) với các ô Củ Tỏi."
  },
  'bridges': {
    en: "Some islands have hidden values (?). Deduce their required bridges from the network.",
    vi: "Một số đảo có giá trị ẩn (?). Suy luận số cầu dựa vào các đảo xung quanh."
  },
  'light-up': {
    en: "Tombstones have appeared! If any light ray touches a Tombstone, it's an immediate conflict.",
    vi: "Bia mộ đã xuất hiện! Nếu tia sáng chiếu trúng Bia mộ, ván đấu sẽ bị lỗi."
  },
  'tents-and-trees': {
    en: "Wolves (🐺) must NOT touch Tents. Place them carefully based on the clues.",
    vi: "Sói (🐺) không được chạm Lều. Hãy đặt Sói cẩn thận dựa theo gợi ý của từng hàng/cột."
  },
  'glyph-match': {
    en: "The Trick card shuffles all unmatched cards. The Treat card gives you a free flip.",
    vi: "Thẻ Trick xáo trộn các thẻ chưa khớp. Thẻ Treat cho phép bạn lật mở miễn phí."
  }
}

interface SoloGameProps {
  gameId?: string
  isSpooky?: boolean
}

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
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
const ALL_SOLO_GAME_IDS = [
  'sudoku', 'minesweeper', 'shikaku', 'water-sort', 'kakuro',
  'queens', 'pipes', 'binairo', 'bridges', 'futoshiki', 'light-up', 'shift-maze', 'tents-and-trees', 'fog-labyrinth', 'glyph-match'
] as const

// ── Main Component ─────────────────────────────────────────────────────────────
export function SoloGame({ gameId = 'sudoku', isSpooky }: SoloGameProps) {
  const { t, locale } = useLanguage()
  const { settings } = useUserSettings()
  const searchParams = useSearchParams()
  const urlDifficulty = searchParams.get('difficulty') as 'Easy' | 'Medium' | 'Hard' | 'Extreme' | null
  const difficulty = urlDifficulty || 'Medium'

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
    gameState,
    updateState,
    createSession,
    restoredTime,
    markComplete,
  } = useGameEngine<any>({ mode: 'solo', gameType: effectiveGameId, difficulty, isSpooky })

  const { user } = useAuth()

  const [gameReady, setGameReady] = useState(false)
  const [seconds, setSeconds] = useState(0)
  const [paused, setPaused] = useState(false)
  const [gameSessionId, setGameSessionId] = useState(Date.now())
  const [completed, setCompleted] = useState(false)

  // ── Modal state ────────────────────────────────────────────────────────────
  const [showResetConfirm, setShowResetConfirm] = useState(false)
  const [showTutorial, setShowTutorial] = useState(false)

  // Holds the game-specific reset callback so ConfirmModal can invoke it
  // without needing to know which game is active.
  const resetActionRef = useRef<() => void>(() => { })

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
  useEffect(() => { secondsRef.current = seconds }, [seconds])

  const gameTitle = useMemo(
    () =>
      effectiveGameId
        .split('-')
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(' '),
    [effectiveGameId],
  )

  const handleNewGame = useCallback((targetGameId?: string | any) => {
    const activeGameId = typeof targetGameId === 'string' ? targetGameId : effectiveGameId
    let initial
    const diffLower = difficulty.toLowerCase() as any
    if (activeGameId === 'sudoku') {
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
      const state = generateWaterSort(difficulty, isSpooky)
      initial = Array.isArray(state) 
        ? { tubes: state, capacity: 4, gameType: 'water-sort' }
        : { ...state, gameType: 'water-sort' }
    } else if (activeGameId === 'kakuro') {
      const state = generateKakuro(difficulty)
      initial = { ...state, gameType: 'kakuro' }
    } else if (activeGameId === 'queens') {
      const state = generateQueens(difficulty, isSpooky)
      initial = { ...state, gameType: 'queens' }
    } else if (activeGameId === 'pipes') {
      const state = generatePipes(difficulty)
      initial = { ...state, gameType: 'pipes' }
    } else if (activeGameId === 'binairo') {
      const state = generateBinairo(difficulty)
      initial = { ...state, gameType: 'binairo' }
    } else if (activeGameId === 'bridges') {
      const state = generateBridges(difficulty, isSpooky)
      initial = { ...state, gameType: 'bridges' }
    } else if (activeGameId === 'futoshiki') {
      const state = generateFutoshiki(difficulty)
      initial = { ...state, gameType: 'futoshiki' }
    } else if (activeGameId === 'light-up') {
      const state = generateLightUp(difficulty, isSpooky)
      initial = { ...state, gameType: 'light-up' }
    } else if (activeGameId === 'shift-maze') {
      const state = generateShiftMaze(difficulty)
      initial = { ...state, gameType: 'shift-maze' }
    } else if (activeGameId === 'tents-and-trees') {
      const state = generateTentsAndTrees(difficulty, isSpooky)
      initial = { ...state, gameType: 'tents-and-trees' }
    } else if (activeGameId === 'fog-labyrinth') {
      const state = generateFogLabyrinth(difficulty)
      initial = { ...state, gameType: 'fog-labyrinth' }
    } else if (activeGameId === 'glyph-match') {
      initial = generateGlyphMatchBoard(difficulty, isSpooky)
    }

    if (user) void createSession(initial)
    updateState(initial)
    initialStateRef.current = initial  // Capture initial state for Reset
    setGameReady(true)
    setSeconds(0)
    setCompleted(false)
    setPaused(false)
    setNotes({})
    setNotesMode(false)
    setGameSessionId(Date.now())
  }, [effectiveGameId, user, createSession, updateState, difficulty, isSpooky])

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
    if (isLoading) return

    if (gameState) {
      initialStateRef.current = gameState  // Capture restored state for Reset
      setGameReady(true)
      setSeconds(restoredTime)
    } else {
      handleNewGame()
    }
  }, [isLoading]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (paused || completed || !gameReady) return
    const id = setInterval(() => setSeconds((s) => s + 1), 1_000)
    return () => clearInterval(id)
  }, [paused, completed, gameReady])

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
      if (paused || completed || effectiveGameId !== 'sudoku') return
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
  }, [handleSudokuInput, paused, completed, effectiveGameId, sudokuSelected])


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

  console.log("Bug Tracker:", {
    effectiveGameId,
    gameType: gameState?.gameType,
    isMatching: isStateMatching(),
    gameReady
  });

  if (!gameReady || !gameState || !isStateMatching()) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-background text-foreground">
        <IconLoader className="h-8 w-8 animate-spin text-muted-foreground" />
        <p className="mt-3 text-sm text-muted-foreground">
          {isLoading ? t('solo.resumingSession') : t('solo.generatingPuzzle')}
        </p>
      </div>
    )
  }

  let boardComponent = null
  let asideComponent = null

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

    asideComponent = (
      <aside className="flex w-full max-w-md xl:w-72 shrink-0 flex-col gap-2 md:gap-4 xl:gap-6 scale-90 md:scale-100 origin-top">
        {conflicts.size > 0 && !completed && (
          <div className="flex items-center gap-2 rounded-lg border border-[var(--pastel-red-fg)]/20 bg-[var(--pastel-red)]/80 px-2 py-1 md:px-3 md:py-2 text-xs text-[var(--pastel-red-fg)]">
            <span className="font-semibold">{conflicts.size}</span>
            <span>conflicting cell{conflicts.size > 1 ? 's' : ''}</span>
          </div>
        )}

        <div className="flex flex-row xl:flex-col gap-2 md:gap-4 xl:gap-6 w-full">
          <div className="flex flex-col gap-1 md:gap-2 flex-1 order-last xl:order-none">
            <p className="px-1 text-xs font-medium uppercase tracking-widest text-muted-foreground">
              {t('solo.tools')}
            </p>
            <ToolButton
              icon={paused ? IconPlay : IconPause}
              label={paused ? t('game.resume') : t('game.pause')}
              active={paused}
              disabled={completed}
              onClick={() => setPaused((p) => !p)}
            />
            <ToolButton
              icon={IconRotateCcw}
              label={t('game.reset')}
              onClick={() => {
                if (paused || completed) return
                // Register the sudoku-specific reset action then open confirm dialog
                resetActionRef.current = () => {
                  updateState({ ...gameState, board: gameState.puzzle.map((r: number[]) => [...r]) }, 0)
                  setNotes({})
                  setSeconds(0)
                }
                setShowResetConfirm(true)
              }}
              disabled={paused || completed}
            />
            <ToolButton
              icon={IconPlus}
              label={t('game.newGame')}
              onClick={handleNewGame}
              disabled={paused || completed}
            />
            {isPracticeMode && (
              <ToolButton
                icon={IconShuffle}
                label={t('game.newRandomGame')}
                onClick={handleNextRandomGame}
                disabled={paused || completed}
              />
            )}
            <ToolButton
              icon={IconEdit}
              label={t('game.notes')}
              active={notesMode}
              disabled={paused || completed}
              onClick={() => setNotesMode(m => !m)}
            />
          </div>

          <div className="flex flex-col gap-1 md:gap-2 flex-1">
            <p className="px-1 text-xs font-medium uppercase tracking-widest text-muted-foreground">
              {t('solo.input')}
            </p>
            <NumPad
              onInput={(n) => handleSudokuInput(n)}
              onErase={() => handleSudokuInput(null)}
              disabled={paused || completed}
            />
          </div>
        </div>
      </aside>
    )
  } else if (effectiveGameId === 'minesweeper' && (!gameState.gameType || gameState.gameType === 'minesweeper')) {
    boardComponent = (
      <MinesweeperBoard
        board={gameState.board}
        totalMines={gameState.mines}
        disabled={paused || completed}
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

    asideComponent = (
      <aside className="flex w-full max-w-md xl:w-72 shrink-0 flex-col gap-6">
        <div className="flex flex-col gap-2">
          <p className="px-1 text-xs font-medium uppercase tracking-widest text-muted-foreground">
            {t('solo.tools')}
          </p>
          <ToolButton
            icon={paused ? IconPlay : IconPause}
            label={paused ? t('game.resume') : t('game.pause')}
            active={paused}
            disabled={completed}
            onClick={() => setPaused((p) => !p)}
          />
          <ToolButton
            icon={IconRotateCcw}
            label={t('game.reset')}
            onClick={() => {
              if (paused || completed) return
              resetActionRef.current = handleNewGame
              setShowResetConfirm(true)
            }}
            disabled={paused || completed}
          />
          <ToolButton
            icon={IconPlus}
            label={t('game.newGame')}
            onClick={handleNewGame}
            disabled={paused || completed}
          />
          {isPracticeMode && (
            <ToolButton
              icon={IconShuffle}
              label={t('game.newRandomGame')}
              onClick={handleNextRandomGame}
              disabled={paused || completed}
            />
          )}
        </div>
        <p className="px-1 text-[11px] leading-relaxed text-muted-foreground/60">
          {t('tips.minesweeper')}
        </p>
      </aside>
    )
  } else if (effectiveGameId === 'shikaku' && (!gameState.gameType || gameState.gameType === 'shikaku')) {
    boardComponent = (
      <ShikakuBoard
        grid={gameState.grid}
        rectangles={gameState.rectangles}
        disabled={paused || completed}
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

    asideComponent = (
      <aside className="flex w-full max-w-md xl:w-72 shrink-0 flex-col gap-6">
        <div className="flex flex-col gap-2">
          <p className="px-1 text-xs font-medium uppercase tracking-widest text-muted-foreground">
            {t('solo.tools')}
          </p>
          <ToolButton
            icon={paused ? IconPlay : IconPause}
            label={paused ? t('game.resume') : t('game.pause')}
            active={paused}
            disabled={completed}
            onClick={() => setPaused((p) => !p)}
          />
          <ToolButton
            icon={IconRotateCcw}
            label={t('game.reset')}
            onClick={() => {
              if (paused || completed) return
              resetActionRef.current = () => {
                updateState({ ...gameState, rectangles: [] }, 0)
                setSeconds(0)
              }
              setShowResetConfirm(true)
            }}
            disabled={paused || completed}
          />
          <ToolButton
            icon={IconPlus}
            label={t('game.newGame')}
            onClick={handleNewGame}
            disabled={paused || completed}
          />
          {isPracticeMode && (
            <ToolButton
              icon={IconShuffle}
              label={t('game.newRandomGame')}
              onClick={handleNextRandomGame}
              disabled={paused || completed}
            />
          )}
        </div>
        <p className="px-1 text-[11px] leading-relaxed text-muted-foreground/60">
          {t('tips.shikaku')}
        </p>
      </aside>
    )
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
          disabled={paused || completed}
          isSpooky={isSpooky}
        />
      )
    }

    asideComponent = (
      <aside className="flex w-full max-w-md xl:w-72 shrink-0 flex-col gap-6">
        <div className="flex flex-col gap-2">
          <p className="px-1 text-xs font-medium uppercase tracking-widest text-muted-foreground">
            {t('solo.tools')}
          </p>
          <ToolButton
            icon={paused ? IconPlay : IconPause}
            label={paused ? t('game.resume') : t('game.pause')}
            active={paused}
            disabled={completed}
            onClick={() => setPaused((p) => !p)}
          />
          <ToolButton
            icon={IconRotateCcw}
            label={t('game.reset')}
            onClick={() => {
              if (paused || completed) return
              resetActionRef.current = () => {
                const init = initialStateRef.current
                if (init) { updateState(init, 0) }
                setSeconds(0)
              }
              setShowResetConfirm(true)
            }}
            disabled={paused || completed}
          />
          <ToolButton
            icon={IconPlus}
            label={t('game.newGame')}
            onClick={handleNewGame}
            disabled={paused || completed}
          />
          {isPracticeMode && (
            <ToolButton
              icon={IconShuffle}
              label={t('game.newRandomGame')}
              onClick={handleNextRandomGame}
              disabled={paused || completed}
            />
          )}
        </div>
        <p className="px-1 text-[11px] leading-relaxed text-muted-foreground/60">
          {t('tips.waterSort')}
        </p>
        {isSpooky && (
          <div className="mt-4 rounded-xl border border-orange-500/30 bg-orange-500/10 p-3.5 backdrop-blur-sm">
            <p className="text-xs font-bold text-orange-500 uppercase tracking-wider mb-1">Spooky Rules</p>
            <p className="text-[11px] text-orange-500/90 leading-relaxed">
              {locale === 'vi' ? SPOOKY_RULES['water-sort'].vi : SPOOKY_RULES['water-sort'].en}
            </p>
          </div>
        )}
      </aside>
    )
  } else if (effectiveGameId === 'kakuro' && (!gameState.gameType || gameState.gameType === 'kakuro')) {
    const conflicts = getKakuroConflicts(gameState.grid)

    boardComponent = (
      <KakuroBoard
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
        disabled={paused || completed}
      />
    )

    asideComponent = (
      <aside className="flex w-full max-w-md xl:w-72 shrink-0 flex-col gap-6">
        {conflicts.size > 0 && !completed && (
          <div className="flex items-center gap-2 rounded-lg border border-[var(--pastel-red-fg)]/20 bg-[var(--pastel-red)]/80 px-3 py-2 text-xs text-[var(--pastel-red-fg)]">
            <span className="font-semibold">{conflicts.size}</span>
            <span>conflicting cell{conflicts.size > 1 ? 's' : ''}</span>
          </div>
        )}
        <div className="flex flex-col gap-2">
          <p className="px-1 text-xs font-medium uppercase tracking-widest text-muted-foreground">
            {t('solo.tools')}
          </p>
          <ToolButton icon={paused ? IconPlay : IconPause} label={paused ? t('game.resume') : t('game.pause')} active={paused} disabled={completed} onClick={() => setPaused((p) => !p)} />
          <ToolButton icon={IconRotateCcw} label={t('game.reset')} onClick={() => { if (paused || completed) return; resetActionRef.current = () => { const init = initialStateRef.current; if (init) { updateState(init, 0) } setSeconds(0) }; setShowResetConfirm(true) }} disabled={paused || completed} />
          <ToolButton icon={IconPlus} label={t('game.newGame')} onClick={handleNewGame} disabled={paused || completed} />
          {isPracticeMode && <ToolButton icon={IconShuffle} label={t('game.newRandomGame')} onClick={handleNextRandomGame} disabled={paused || completed} />}
        </div>
        <p className="px-1 text-[11px] leading-relaxed text-muted-foreground/60">
          {t('tips.kakuro')}
        </p>
      </aside>
    )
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
        disabled={paused || completed}
        onUndoStateChange={handleUndoStateChange}
        isSpooky={isSpooky}
      />
    )
    asideComponent = (
      <aside className="flex w-full max-w-md xl:w-72 shrink-0 flex-col gap-6">
        {conflicts.size > 0 && !completed && (
          <div className="flex items-center gap-2 rounded-lg border border-[var(--pastel-red-fg)]/20 bg-[var(--pastel-red)]/80 px-3 py-2 text-xs text-[var(--pastel-red-fg)]">
            <span className="font-semibold">{conflicts.size / 2}</span>
            <span>conflicting pair{conflicts.size > 2 ? 's' : ''}</span>
          </div>
        )}
        <div className="flex flex-col gap-2">
          <p className="px-1 text-xs font-medium uppercase tracking-widest text-muted-foreground">
            {t('solo.tools')}
          </p>
          <ToolButton icon={paused ? IconPlay : IconPause} label={paused ? t('game.resume') : t('game.pause')} active={paused} disabled={completed} onClick={() => setPaused((p) => !p)} />
          <ToolButton icon={IconUndo} label={'Undo'} onClick={() => undoActionRef.current?.()} disabled={paused || completed || !canUndo} />
          <ToolButton icon={IconRotateCcw} label={t('game.reset')} onClick={() => { if (paused || completed) return; resetActionRef.current = () => { const init = initialStateRef.current; if (init) { updateState(init, 0) } setSeconds(0) }; setShowResetConfirm(true) }} disabled={paused || completed} />
          <ToolButton icon={IconPlus} label={t('game.newGame')} onClick={handleNewGame} disabled={paused || completed} />
          {isPracticeMode && <ToolButton icon={IconShuffle} label={t('game.newRandomGame')} onClick={handleNextRandomGame} disabled={paused || completed} />}
        </div>
        <p className="px-1 text-[11px] leading-relaxed text-muted-foreground/60">
          {t('tips.queens').replace('{n}', gameState.targetQueens)}
        </p>
        {isSpooky && (
          <div className="mt-4 rounded-xl border border-orange-500/30 bg-orange-500/10 p-3.5 backdrop-blur-sm">
            <p className="text-xs font-bold text-orange-500 uppercase tracking-wider mb-1">Spooky Rules</p>
            <p className="text-[11px] text-orange-500/90 leading-relaxed">
              {locale === 'vi' ? SPOOKY_RULES['queens'].vi : SPOOKY_RULES['queens'].en}
            </p>
          </div>
        )}
      </aside>
    )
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
        disabled={paused || completed}
      />
    )
    asideComponent = (
      <aside className="flex w-full max-w-md xl:w-72 shrink-0 flex-col gap-6">
        {conflicts.size > 0 && !completed && (
          <div className="flex items-center gap-2 rounded-lg border border-[var(--pastel-red-fg)]/20 bg-[var(--pastel-red)]/80 px-3 py-2 text-xs text-[var(--pastel-red-fg)]">
            <span className="font-semibold">{conflicts.size}</span>
            <span>open end{conflicts.size > 1 ? 's' : ''}</span>
          </div>
        )}
        <div className="flex flex-col gap-2">
          <p className="px-1 text-xs font-medium uppercase tracking-widest text-muted-foreground">
            {t('solo.tools')}
          </p>
          <ToolButton icon={paused ? IconPlay : IconPause} label={paused ? t('game.resume') : t('game.pause')} active={paused} disabled={completed} onClick={() => setPaused((p) => !p)} />
          <ToolButton icon={IconRotateCcw} label={t('game.reset')} onClick={() => { if (paused || completed) return; resetActionRef.current = () => { const init = initialStateRef.current; if (init) { updateState(init, 0) } setSeconds(0) }; setShowResetConfirm(true) }} disabled={paused || completed} />
          <ToolButton icon={IconPlus} label={t('game.newGame')} onClick={handleNewGame} disabled={paused || completed} />
          {isPracticeMode && <ToolButton icon={IconShuffle} label={t('game.newRandomGame')} onClick={handleNextRandomGame} disabled={paused || completed} />}
        </div>
        <p className="px-1 text-[11px] leading-relaxed text-muted-foreground/60">
          {t('tips.pipes')}
        </p>
      </aside>
    )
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
        disabled={paused || completed}
        onUndoStateChange={handleUndoStateChange}
      />
    )
    asideComponent = (
      <aside className="flex w-full max-w-md xl:w-72 shrink-0 flex-col gap-6">
        <div className="flex flex-col gap-2">
          <p className="px-1 text-xs font-medium uppercase tracking-widest text-muted-foreground">
            {t('solo.tools')}
          </p>
          <ToolButton icon={paused ? IconPlay : IconPause} label={paused ? t('game.resume') : t('game.pause')} active={paused} disabled={completed} onClick={() => setPaused((p) => !p)} />
          <ToolButton icon={IconUndo} label={'Undo'} onClick={() => undoActionRef.current?.()} disabled={paused || completed || !canUndo} />
          <ToolButton icon={IconRotateCcw} label={t('game.reset')} onClick={() => { if (paused || completed) return; resetActionRef.current = () => { const init = initialStateRef.current; if (init) { updateState(init, 0) } setSeconds(0) }; setShowResetConfirm(true) }} disabled={paused || completed} />
          <ToolButton icon={IconPlus} label={t('game.newGame')} onClick={handleNewGame} disabled={paused || completed} />
          {isPracticeMode && <ToolButton icon={IconShuffle} label={t('game.newRandomGame')} onClick={handleNextRandomGame} disabled={paused || completed} />}
        </div>
        <p className="px-1 text-[11px] leading-relaxed text-muted-foreground/60">
          {t('tips.binairo')}
        </p>
      </aside>
    )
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
        disabled={paused || completed}
        isSpooky={isSpooky}
      />
    )
    asideComponent = (
      <aside className="flex w-full max-w-md xl:w-72 shrink-0 flex-col gap-6">
        <div className="flex flex-col gap-2">
          <p className="px-1 text-xs font-medium uppercase tracking-widest text-muted-foreground">
            {t('solo.tools')}
          </p>
          <ToolButton icon={paused ? IconPlay : IconPause} label={paused ? t('game.resume') : t('game.pause')} active={paused} disabled={completed} onClick={() => setPaused((p) => !p)} />
          <ToolButton icon={IconRotateCcw} label={t('game.reset')} onClick={() => { if (paused || completed) return; resetActionRef.current = () => { const init = initialStateRef.current; if (init) { updateState(init, 0) } setSeconds(0) }; setShowResetConfirm(true) }} disabled={paused || completed} />
          <ToolButton icon={IconPlus} label={t('game.newGame')} onClick={handleNewGame} disabled={paused || completed} />
          {isPracticeMode && <ToolButton icon={IconShuffle} label={t('game.newRandomGame')} onClick={handleNextRandomGame} disabled={paused || completed} />}
        </div>
        <p className="px-1 text-[11px] leading-relaxed text-muted-foreground/60">
          {t('tips.bridges')}
        </p>
        {isSpooky && (
          <div className="mt-4 rounded-xl border border-orange-500/30 bg-orange-500/10 p-3.5 backdrop-blur-sm">
            <p className="text-xs font-bold text-orange-500 uppercase tracking-wider mb-1">Spooky Rules</p>
            <p className="text-[11px] text-orange-500/90 leading-relaxed">
              {locale === 'vi' ? SPOOKY_RULES['bridges'].vi : SPOOKY_RULES['bridges'].en}
            </p>
          </div>
        )}
      </aside>
    )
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
        disabled={paused || completed}
        onUndoStateChange={handleUndoStateChange}
      />
    )
    const futoshikiConflicts = getFutoshikiConflicts(gameState)
    asideComponent = (
      <aside className="flex w-full max-w-md xl:w-72 shrink-0 flex-col gap-6">
        {futoshikiConflicts.size > 0 && !completed && (
          <div className="flex items-center gap-2 rounded-lg border border-[var(--pastel-red-fg)]/20 bg-[var(--pastel-red)]/80 px-3 py-2 text-xs text-[var(--pastel-red-fg)]">
            <span className="font-semibold">{futoshikiConflicts.size}</span>
            <span>conflicting cell{futoshikiConflicts.size > 1 ? 's' : ''}</span>
          </div>
        )}
        <div className="flex flex-col gap-2">
          <p className="px-1 text-xs font-medium uppercase tracking-widest text-muted-foreground">
            {t('solo.tools')}
          </p>
          <ToolButton icon={paused ? IconPlay : IconPause} label={paused ? t('game.resume') : t('game.pause')} active={paused} disabled={completed} onClick={() => setPaused((p) => !p)} />
          <ToolButton icon={IconUndo} label={'Undo'} onClick={() => undoActionRef.current?.()} disabled={paused || completed || !canUndo} />
          <ToolButton icon={IconRotateCcw} label={t('game.reset')} onClick={() => { if (paused || completed) return; resetActionRef.current = () => { const init = initialStateRef.current; if (init) { updateState(init, 0) } setSeconds(0) }; setShowResetConfirm(true) }} disabled={paused || completed} />
          <ToolButton icon={IconPlus} label={t('game.newGame')} onClick={handleNewGame} disabled={paused || completed} />
          {isPracticeMode && <ToolButton icon={IconShuffle} label={t('game.newRandomGame')} onClick={handleNextRandomGame} disabled={paused || completed} />}
        </div>
        <p className="px-1 text-[11px] leading-relaxed text-muted-foreground/60">
          {t('tips.futoshiki')}
        </p>
      </aside>
    )
  } else if (effectiveGameId === 'light-up' && (!gameState.gameType || gameState.gameType === 'light-up')) {
    const litUpConflicts = getLightUpConflicts(gameState)
    const litUpState = applyIllumination(gameState)

    boardComponent = (
      <LightUpBoard
        state={litUpState}
        onStateChange={(newState) => {
          updateState(newState, secondsRef.current)
          if (checkLightUpWin(newState)) {
            setCompleted(true)
            if (user) void markComplete(secondsRef.current)
          }
        }}
        disabled={paused || completed}
        onUndoStateChange={handleUndoStateChange}
        isSpooky={isSpooky}
      />
    )
    asideComponent = (
      <aside className="flex w-full max-w-md xl:w-72 shrink-0 flex-col gap-6">
        {litUpConflicts.size > 0 && !completed && (
          <div className="flex items-center gap-2 rounded-lg border border-[var(--pastel-red-fg)]/20 bg-[var(--pastel-red)]/80 px-3 py-2 text-xs text-[var(--pastel-red-fg)]">
            <span className="font-semibold">{litUpConflicts.size}</span>
            <span>conflict{litUpConflicts.size > 1 ? 's' : ''}</span>
          </div>
        )}
        <div className="flex flex-col gap-2">
          <p className="px-1 text-xs font-medium uppercase tracking-widest text-muted-foreground">
            {t('solo.tools')}
          </p>
          <ToolButton icon={paused ? IconPlay : IconPause} label={paused ? t('game.resume') : t('game.pause')} active={paused} disabled={completed} onClick={() => setPaused((p) => !p)} />
          <ToolButton icon={IconUndo} label={'Undo'} onClick={() => undoActionRef.current?.()} disabled={paused || completed || !canUndo} />
          <ToolButton icon={IconRotateCcw} label={t('game.reset')} onClick={() => { if (paused || completed) return; resetActionRef.current = () => { const init = initialStateRef.current; if (init) { updateState(init, 0) } setSeconds(0) }; setShowResetConfirm(true) }} disabled={paused || completed} />
          <ToolButton icon={IconPlus} label={t('game.newGame')} onClick={handleNewGame} disabled={paused || completed} />
          {isPracticeMode && <ToolButton icon={IconShuffle} label={t('game.newRandomGame')} onClick={handleNextRandomGame} disabled={paused || completed} />}
        </div>
        <p className="px-1 text-[11px] leading-relaxed text-muted-foreground/60">
          {t('tips.lightUp')}
        </p>
        {isSpooky && (
          <div className="mt-4 rounded-xl border border-orange-500/30 bg-orange-500/10 p-3.5 backdrop-blur-sm">
            <p className="text-xs font-bold text-orange-500 uppercase tracking-wider mb-1">Spooky Rules</p>
            <p className="text-[11px] text-orange-500/90 leading-relaxed">
              {locale === 'vi' ? SPOOKY_RULES['light-up'].vi : SPOOKY_RULES['light-up'].en}
            </p>
          </div>
        )}
      </aside>
    )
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
        disabled={paused || completed}
      />
    )
    asideComponent = (
      <aside className="flex w-full max-w-md xl:w-72 shrink-0 flex-col gap-6">
        <div className="flex flex-col gap-2">
          <p className="px-1 text-xs font-medium uppercase tracking-widest text-muted-foreground">
            {t('solo.tools')}
          </p>
          <ToolButton icon={paused ? IconPlay : IconPause} label={paused ? t('game.resume') : t('game.pause')} active={paused} disabled={completed} onClick={() => setPaused((p) => !p)} />
          <ToolButton icon={IconRotateCcw} label={t('game.reset')} onClick={() => { if (paused || completed) return; resetActionRef.current = () => { const init = initialStateRef.current; if (init) { updateState(init, 0) } setSeconds(0) }; setShowResetConfirm(true) }} disabled={paused || completed} />
          <ToolButton icon={IconPlus} label={t('game.newGame')} onClick={handleNewGame} disabled={paused || completed} />
          {isPracticeMode && <ToolButton icon={IconShuffle} label={t('game.newRandomGame')} onClick={handleNextRandomGame} disabled={paused || completed} />}
        </div>
        <p className="px-1 text-[11px] leading-relaxed text-muted-foreground/60">
          {t('tips.shiftMaze')}
        </p>
      </aside>
    )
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
        disabled={paused || completed}
        onUndoStateChange={handleUndoStateChange}
        isSpooky={isSpooky}
      />
    )
    asideComponent = (
      <aside className="flex w-full max-w-md xl:w-72 shrink-0 flex-col gap-6">
        <div className="flex flex-col gap-2">
          <p className="px-1 text-xs font-medium uppercase tracking-widest text-muted-foreground">
            {t('solo.tools')}
          </p>
          <ToolButton icon={paused ? IconPlay : IconPause} label={paused ? t('game.resume') : t('game.pause')} active={paused} disabled={completed} onClick={() => setPaused((p) => !p)} />
          <ToolButton icon={IconUndo} label={'Undo'} onClick={() => undoActionRef.current?.()} disabled={paused || completed || !canUndo} />
          <ToolButton icon={IconRotateCcw} label={t('game.reset')} onClick={() => { if (paused || completed) return; resetActionRef.current = () => { const init = initialStateRef.current; if (init) { updateState(init, 0) } setSeconds(0) }; setShowResetConfirm(true) }} disabled={paused || completed} />
          <ToolButton icon={IconPlus} label={t('game.newGame')} onClick={handleNewGame} disabled={paused || completed} />
          {isPracticeMode && <ToolButton icon={IconShuffle} label={t('game.newRandomGame')} onClick={handleNextRandomGame} disabled={paused || completed} />}
        </div>
        <p className="px-1 text-[11px] leading-relaxed text-muted-foreground/60">
          {t('tips.tentsAndTrees')}
        </p>
        {isSpooky && (
          <div className="mt-4 rounded-xl border border-orange-500/30 bg-orange-500/10 p-3.5 backdrop-blur-sm">
            <p className="text-xs font-bold text-orange-500 uppercase tracking-wider mb-1">Spooky Rules</p>
            <p className="text-[11px] text-orange-500/90 leading-relaxed">
              {locale === 'vi' ? SPOOKY_RULES['tents-and-trees'].vi : SPOOKY_RULES['tents-and-trees'].en}
            </p>
          </div>
        )}
      </aside>
    )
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
        disabled={paused || completed}
      />
    )
    asideComponent = (
      <aside className="flex w-full max-w-md xl:w-72 shrink-0 flex-col gap-6">
        <div className="flex flex-col gap-2">
          <p className="px-1 text-xs font-medium uppercase tracking-widest text-muted-foreground">
            {t('solo.tools')}
          </p>
          <ToolButton icon={paused ? IconPlay : IconPause} label={paused ? t('game.resume') : t('game.pause')} active={paused} disabled={completed} onClick={() => setPaused((p) => !p)} />
          <ToolButton icon={IconRotateCcw} label={t('game.reset')} onClick={() => { if (paused || completed) return; resetActionRef.current = () => { const init = initialStateRef.current; if (init) { updateState(init, 0) } setSeconds(0) }; setShowResetConfirm(true) }} disabled={paused || completed} />
          <ToolButton icon={IconPlus} label={t('game.newGame')} onClick={handleNewGame} disabled={paused || completed} />
          {isPracticeMode && <ToolButton icon={IconShuffle} label={t('game.newRandomGame')} onClick={handleNextRandomGame} disabled={paused || completed} />}
        </div>
        <p className="px-1 text-[11px] leading-relaxed text-muted-foreground/60">
          Navigate through the fog of war. Find keys to open doors. Avoid getting lost in wormholes!
        </p>
      </aside>
    )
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
        disabled={paused || completed}
        isSpooky={isSpooky}
      />
    )
    asideComponent = (
      <aside className="flex w-full max-w-md xl:w-72 shrink-0 flex-col gap-6">
        <div className="flex flex-col gap-2">
          <p className="px-1 text-xs font-medium uppercase tracking-widest text-muted-foreground">
            {t('solo.tools')}
          </p>
          <ToolButton icon={paused ? IconPlay : IconPause} label={paused ? t('game.resume') : t('game.pause')} active={paused} disabled={completed} onClick={() => setPaused((p) => !p)} />
          <ToolButton icon={IconPlus} label={t('game.newGame')} onClick={handleNewGame} disabled={paused || completed} />
          {isPracticeMode && <ToolButton icon={IconShuffle} label={t('game.newRandomGame')} onClick={handleNextRandomGame} disabled={paused || completed} />}
        </div>
        <p className="px-1 text-[11px] leading-relaxed text-muted-foreground/60">
          Flip pairs of cards and match identical glyph combinations. No undo — every flip is final!
        </p>
        {isSpooky && (
          <div className="mt-4 rounded-xl border border-orange-500/30 bg-orange-500/10 p-3.5 backdrop-blur-sm">
            <p className="text-xs font-bold text-orange-500 uppercase tracking-wider mb-1">Spooky Rules</p>
            <p className="text-[11px] text-orange-500/90 leading-relaxed">
              {locale === 'vi' ? SPOOKY_RULES['glyph-match'].vi : SPOOKY_RULES['glyph-match'].en}
            </p>
          </div>
        )}
      </aside>
    )
  }

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <header className="flex items-center justify-between border-b border-border px-6 py-4">
        <a
          href="/"
          className="flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <IconArrowLeft className="h-4 w-4" />
          {t('solo.backToCatalog')}
        </a>

        <div className="flex flex-col items-start gap-1">
          <h1 className="text-xl font-bold tracking-tight text-foreground leading-none">{gameTitle}</h1>
          <div className="flex items-center gap-2">
            <span className="rounded border border-border bg-card/40 px-2.5 py-0.5 text-xs font-medium text-foreground">
              {difficulty}
            </span>
            {user && (
              <span className="rounded border border-border bg-card/40 px-2.5 py-0.5 text-xs text-muted-foreground">
                {t('solo.autoSaving')}
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Help / Tutorial button */}
          <button
            type="button"
            id="tutorial-help-button"
            aria-label="How to play"
            title="How to play"
            onClick={() => setShowTutorial(true)}
            className="flex size-8 items-center justify-center rounded border border-border text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
          >
            <svg viewBox="0 0 24 24" fill="none" className="size-4" aria-hidden="true">
              <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.75" />
              <path d="M12 17v-1" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              <path d="M12 13.5c0-1.5 2.5-1.5 2.5-3.5a2.5 2.5 0 0 0-5 0" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
            </svg>
          </button>

          {/* Timer */}
          <div className="flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-1.5 font-mono text-sm tabular-nums text-foreground">
            <IconClock className="h-4 w-4 text-muted-foreground" />
            {settings.hideTimer ? '∞' : formatTime(seconds)}
          </div>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-6 py-10 select-none">
        <div className="flex flex-col xl:flex-row gap-6 xl:gap-12 items-center xl:items-start max-w-full">
          <div className="relative max-w-full">
            <div key={gameSessionId} className="max-w-full overflow-x-auto pb-4">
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

            {completed && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-5 rounded-lg border border-border bg-background/95 backdrop-blur-md z-10">
                <div className="flex flex-col items-center gap-2">
                  <IconCheckCircle
                    className="h-12 w-12 text-foreground"
                  />
                  <p className="text-lg font-semibold text-foreground">
                    {gameState.hitMine ? t('solo.gameOver') : t('solo.puzzleComplete')}
                  </p>
                  <p className="font-mono text-2xl tabular-nums text-foreground">
                    {formatTime(seconds)}
                  </p>
                  <p className="text-xs text-muted-foreground">{t('solo.timeElapsed')}</p>
                </div>
                <div className="flex gap-3">
                  {isPracticeMode && (
                    <button
                      type="button"
                      onClick={handleNextRandomGame}
                      className="flex items-center gap-2 rounded-lg border border-transparent bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {t('solo.nextRandomGame')}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleNewGame}
                    className="flex items-center gap-2 rounded-lg border border-border bg-card px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {t('solo.newGameWithId').replace('{game}', gameTitle)}
                  </button>
                </div>
              </div>
            )}
          </div>

          {asideComponent}
        </div>
      </main>

      <footer className="border-t border-border px-6 py-4">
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
        onConfirm={() => {
          setShowResetConfirm(false)
          resetActionRef.current()
        }}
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
