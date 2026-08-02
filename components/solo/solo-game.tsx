'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Loader2,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Undo2,
  Edit3,
} from 'lucide-react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { SudokuBoard, type Cell } from '@/components/solo/sudoku-board'
import { ToolButton } from '@/components/solo/tool-button'
import { NumPad } from '@/components/solo/num-pad'
import { useAuth } from '@/components/auth-provider'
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

interface SoloGameProps {
  gameId?: string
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

export function SoloGame({ gameId = 'sudoku' }: SoloGameProps) {
  const searchParams = useSearchParams()
  const urlDifficulty = searchParams.get('difficulty') as 'Easy' | 'Medium' | 'Hard' | 'Extreme' | null
  const difficulty = urlDifficulty || 'Medium'

  const {
    isLoading,
    error,
    gameState,
    updateState,
    createSession,
    restoredTime,
    markComplete,
  } = useGameEngine<any>({ mode: 'solo', gameType: gameId, difficulty })

  const { user } = useAuth()

  const [gameReady, setGameReady] = useState(false)
  const [seconds, setSeconds] = useState(0)
  const [paused, setPaused] = useState(false)
  const [completed, setCompleted] = useState(false)
  
  // Game-specific local state (for things not synced, or for UI)
  const [sudokuSelected, setSudokuSelected] = useState<{ row: number; col: number } | null>(null)
  const [notesMode, setNotesMode] = useState(false)
  const [notes, setNotes] = useState<Record<string, number[]>>({})
  
  const secondsRef = useRef(0)
  useEffect(() => { secondsRef.current = seconds }, [seconds])

  const gameTitle = useMemo(
    () =>
      gameId
        .split('-')
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(' '),
    [gameId],
  )

  const handleNewGame = useCallback(() => {
    let initial
    const diffLower = difficulty.toLowerCase() as any
    if (gameId === 'sudoku') {
      const { puzzle, solution } = generatePuzzle(diffLower)
      initial = { puzzle, board: puzzle.map((r) => [...r]), solution, gameType: 'sudoku' }
    } else if (gameId === 'minesweeper') {
      const { rows, cols, mines } = MINESWEEPER_DIFFICULTIES[diffLower as keyof typeof MINESWEEPER_DIFFICULTIES]
      initial = { board: createEmptyBoard(rows, cols), mines, isFirstClick: true, gameType: 'minesweeper', hitMine: false }
    } else if (gameId === 'shikaku') {
      const { size } = SHIKAKU_DIFFICULTIES[diffLower as keyof typeof SHIKAKU_DIFFICULTIES]
      const { grid, solutionRects } = generateShikaku(size)
      initial = { grid, rectangles: [], targetRectangles: solutionRects, gameType: 'shikaku' }
    } else if (gameId === 'water-sort') {
      const state = generateWaterSort(difficulty)
      initial = { ...state, gameType: 'water-sort' }
    } else if (gameId === 'kakuro') {
      const state = generateKakuro(difficulty)
      initial = { ...state, gameType: 'kakuro' }
    } else if (gameId === 'queens') {
      const state = generateQueens(difficulty)
      initial = { ...state, gameType: 'queens' }
    } else if (gameId === 'pipes') {
      const state = generatePipes(difficulty)
      initial = { ...state, gameType: 'pipes' }
    } else if (gameId === 'binairo') {
      const state = generateBinairo(difficulty)
      initial = { ...state, gameType: 'binairo' }
    }

    if (user) void createSession(initial)
    updateState(initial)
    setGameReady(true)
    setSeconds(0)
    setCompleted(false)
    setPaused(false)
    setNotes({})
    setNotesMode(false)
  }, [gameId, user, createSession, updateState])

  useEffect(() => {
    if (isLoading) return
    if (gameState) {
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
      if (paused || completed || gameId !== 'sudoku') return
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
  }, [handleSudokuInput, paused, completed, gameId, sudokuSelected])

  if (!gameReady || !gameState) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-background text-foreground">
        <Loader2 className="h-8 w-8 animate-spin text-neon-cyan" strokeWidth={1.5} />
        <p className="mt-3 text-sm text-muted-foreground">
          {isLoading ? 'Resuming your last session…' : 'Generating puzzle…'}
        </p>
      </div>
    )
  }

  let boardComponent = null
  let asideComponent = null

  const isSudoku = gameId === 'sudoku' && (!gameState.gameType || gameState.gameType === 'sudoku')
  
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
      <aside className="flex w-full flex-col gap-6 lg:w-56">
        {conflicts.size > 0 && !completed && (
        <div className="flex items-center gap-2 rounded-lg border border-neon-rose/30 bg-neon-rose/10 px-3 py-2 text-xs text-neon-rose">
            <span className="font-semibold">{conflicts.size}</span>
            <span>conflicting cell{conflicts.size > 1 ? 's' : ''}</span>
          </div>
        )}

        <div className="flex flex-col gap-2">
          <p className="px-1 text-xs font-medium uppercase tracking-widest text-muted-foreground">
            Tools
          </p>
          <ToolButton
            icon={paused ? Play : Pause}
            label={paused ? 'Resume' : 'Pause'}
            active={paused}
            disabled={completed}
            onClick={() => setPaused((p) => !p)}
          />
          <ToolButton
            icon={RotateCcw}
            label="Reset"
            onClick={() => {
              if (paused || completed) return
              updateState({ ...gameState, board: gameState.puzzle.map((r: number[]) => [...r]) }, 0)
              setNotes({})
              setSeconds(0)
            }}
            disabled={paused || completed}
          />
          <ToolButton
            icon={Plus}
            label="New Game"
            onClick={handleNewGame}
            disabled={paused || completed}
          />
          <ToolButton
            icon={Edit3}
            label="Notes"
            active={notesMode}
            disabled={paused || completed}
            onClick={() => setNotesMode(m => !m)}
          />
        </div>

        <div className="flex flex-col gap-2">
          <p className="px-1 text-xs font-medium uppercase tracking-widest text-muted-foreground">
            Input
          </p>
          <NumPad
            onInput={(n) => handleSudokuInput(n)}
            onErase={() => handleSudokuInput(null)}
            disabled={paused || completed}
          />
        </div>
      </aside>
    )
  } else if (gameId === 'minesweeper' && (!gameState.gameType || gameState.gameType === 'minesweeper')) {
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
      <aside className="flex w-full flex-col gap-6 lg:w-56">
         <div className="flex flex-col gap-2">
          <p className="px-1 text-xs font-medium uppercase tracking-widest text-muted-foreground">
            Tools
          </p>
          <ToolButton
            icon={paused ? Play : Pause}
            label={paused ? 'Resume' : 'Pause'}
            active={paused}
            disabled={completed}
            onClick={() => setPaused((p) => !p)}
          />
          <ToolButton
            icon={RotateCcw}
            label="Reset"
            onClick={() => {
              if (paused || completed) return
              handleNewGame()
            }}
            disabled={paused || completed}
          />
          <ToolButton
            icon={Plus}
            label="New Game"
            onClick={handleNewGame}
            disabled={paused || completed}
          />
        </div>
        <p className="px-1 text-[11px] leading-relaxed text-muted-foreground/60">
          Tip: Left click to reveal, right click to flag a mine.
        </p>
      </aside>
    )
  } else if (gameId === 'shikaku' && (!gameState.gameType || gameState.gameType === 'shikaku')) {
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
      <aside className="flex w-full flex-col gap-6 lg:w-56">
         <div className="flex flex-col gap-2">
          <p className="px-1 text-xs font-medium uppercase tracking-widest text-muted-foreground">
            Tools
          </p>
          <ToolButton
            icon={paused ? Play : Pause}
            label={paused ? 'Resume' : 'Pause'}
            active={paused}
            disabled={completed}
            onClick={() => setPaused((p) => !p)}
          />
          <ToolButton
            icon={RotateCcw}
            label="Reset"
            onClick={() => {
              if (paused || completed) return
              updateState({ ...gameState, rectangles: [] }, 0)
              setSeconds(0)
            }}
            disabled={paused || completed}
          />
          <ToolButton
            icon={Plus}
            label="New Game"
            onClick={handleNewGame}
            disabled={paused || completed}
          />
        </div>
        <p className="px-1 text-[11px] leading-relaxed text-muted-foreground/60">
          Tip: Drag from a number to create a rectangle that contains exactly that many cells. Every cell must belong to exactly one rectangle, and every rectangle must contain exactly one number.
        </p>
      </aside>
    )
  } else if (gameId === 'water-sort' && (!gameState.gameType || gameState.gameType === 'water-sort')) {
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
        />
      )
    }
    
    asideComponent = (
      <aside className="flex w-full flex-col gap-6 lg:w-56">
         <div className="flex flex-col gap-2">
          <p className="px-1 text-xs font-medium uppercase tracking-widest text-muted-foreground">
            Tools
          </p>
          <ToolButton
            icon={paused ? Play : Pause}
            label={paused ? 'Resume' : 'Pause'}
            active={paused}
            disabled={completed}
            onClick={() => setPaused((p) => !p)}
          />
          <ToolButton
            icon={RotateCcw}
            label="Reset"
            onClick={() => {
              if (paused || completed) return
              handleNewGame()
            }}
            disabled={paused || completed}
          />
          <ToolButton
            icon={Plus}
            label="New Game"
            onClick={handleNewGame}
            disabled={paused || completed}
          />
        </div>
        <p className="px-1 text-[11px] leading-relaxed text-muted-foreground/60">
          Tip: Pour liquid from one tube to another. A tube can only receive liquid if it's empty, or if its top color matches the one you are pouring and it has enough space.
        </p>
      </aside>
    )
  } else if (gameId === 'kakuro' && (!gameState.gameType || gameState.gameType === 'kakuro')) {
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
      <aside className="flex w-full flex-col gap-6 lg:w-56">
        {conflicts.size > 0 && !completed && (
          <div className="flex items-center gap-2 rounded-lg border border-neon-rose/30 bg-neon-rose/10 px-3 py-2 text-xs text-neon-rose">
            <span className="font-semibold">{conflicts.size}</span>
            <span>conflicting cell{conflicts.size > 1 ? 's' : ''}</span>
          </div>
        )}
         <div className="flex flex-col gap-2">
          <p className="px-1 text-xs font-medium uppercase tracking-widest text-muted-foreground">
            Tools
          </p>
          <ToolButton icon={paused ? Play : Pause} label={paused ? 'Resume' : 'Pause'} active={paused} disabled={completed} onClick={() => setPaused((p) => !p)} />
          <ToolButton icon={RotateCcw} label="Reset" onClick={() => { if (paused || completed) return; handleNewGame() }} disabled={paused || completed} />
          <ToolButton icon={Plus} label="New Game" onClick={handleNewGame} disabled={paused || completed} />
        </div>
        <p className="px-1 text-[11px] leading-relaxed text-muted-foreground/60">
          Tip: Fill the white cells with digits 1-9 so that the sum in each contiguous run matches the given clue. No digit can repeat within a single sum.
        </p>
      </aside>
    )
  } else if (gameId === 'queens' && (!gameState.gameType || gameState.gameType === 'queens')) {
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
      />
    )
    asideComponent = (
      <aside className="flex w-full flex-col gap-6 lg:w-56">
        {conflicts.size > 0 && !completed && (
          <div className="flex items-center gap-2 rounded-lg border border-neon-rose/30 bg-neon-rose/10 px-3 py-2 text-xs text-neon-rose">
            <span className="font-semibold">{conflicts.size / 2}</span>
            <span>conflicting pair{conflicts.size > 2 ? 's' : ''}</span>
          </div>
        )}
         <div className="flex flex-col gap-2">
          <p className="px-1 text-xs font-medium uppercase tracking-widest text-muted-foreground">
            Tools
          </p>
          <ToolButton icon={paused ? Play : Pause} label={paused ? 'Resume' : 'Pause'} active={paused} disabled={completed} onClick={() => setPaused((p) => !p)} />
          <ToolButton icon={RotateCcw} label="Reset" onClick={() => { if (paused || completed) return; handleNewGame() }} disabled={paused || completed} />
          <ToolButton icon={Plus} label="New Game" onClick={handleNewGame} disabled={paused || completed} />
        </div>
        <p className="px-1 text-[11px] leading-relaxed text-muted-foreground/60">
          Tip: Place exactly {gameState.targetQueens} queens so that no two queens touch each other, even diagonally.
        </p>
      </aside>
    )
  } else if (gameId === 'pipes' && (!gameState.gameType || gameState.gameType === 'pipes')) {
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
      <aside className="flex w-full flex-col gap-6 lg:w-56">
        {conflicts.size > 0 && !completed && (
          <div className="flex items-center gap-2 rounded-lg border border-neon-rose/30 bg-neon-rose/10 px-3 py-2 text-xs text-neon-rose">
            <span className="font-semibold">{conflicts.size}</span>
            <span>open end{conflicts.size > 1 ? 's' : ''}</span>
          </div>
        )}
         <div className="flex flex-col gap-2">
          <p className="px-1 text-xs font-medium uppercase tracking-widest text-muted-foreground">
            Tools
          </p>
          <ToolButton icon={paused ? Play : Pause} label={paused ? 'Resume' : 'Pause'} active={paused} disabled={completed} onClick={() => setPaused((p) => !p)} />
          <ToolButton icon={RotateCcw} label="Reset" onClick={() => { if (paused || completed) return; handleNewGame() }} disabled={paused || completed} />
          <ToolButton icon={Plus} label="New Game" onClick={handleNewGame} disabled={paused || completed} />
        </div>
        <p className="px-1 text-[11px] leading-relaxed text-muted-foreground/60">
          Tip: Rotate the pipes to connect them all into a single closed network. There should be no open ends anywhere.
        </p>
      </aside>
    )
  } else if (gameId === 'binairo' && (!gameState.gameType || gameState.gameType === 'binairo')) {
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
      />
    )
    asideComponent = (
      <aside className="flex w-full flex-col gap-6 lg:w-56">
         <div className="flex flex-col gap-2">
          <p className="px-1 text-xs font-medium uppercase tracking-widest text-muted-foreground">
            Tools
          </p>
          <ToolButton icon={paused ? Play : Pause} label={paused ? 'Resume' : 'Pause'} active={paused} disabled={completed} onClick={() => setPaused((p) => !p)} />
          <ToolButton icon={RotateCcw} label="Reset" onClick={() => { if (paused || completed) return; handleNewGame() }} disabled={paused || completed} />
          <ToolButton icon={Plus} label="New Game" onClick={handleNewGame} disabled={paused || completed} />
        </div>
        <p className="px-1 text-[11px] leading-relaxed text-muted-foreground/60">
          Tip: Connect matching colored dots with paths. Drag or click sequentially from a dot to draw a path. All empty space must be covered.
        </p>
      </aside>
    )
  }

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <header className="flex items-center justify-between border-b border-border px-6 py-4">
        <Link
          href="/"
          className="flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={1.75} />
          Back to Catalog
        </Link>

        <div className="flex items-center gap-3">
          <h1 className="text-base font-semibold tracking-tight text-foreground">{gameTitle}</h1>
          <span className="rounded-full border border-neon-cyan/30 bg-neon-cyan/10 px-2.5 py-0.5 text-xs font-medium text-neon-cyan">
            {difficulty}
          </span>
          {user && (
            <span className="rounded-full border border-border bg-card/40 px-2.5 py-0.5 text-xs text-muted-foreground">
              Auto-saving
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-1.5 font-mono text-sm tabular-nums text-foreground">
          <Clock className="h-4 w-4 text-neon-cyan" strokeWidth={1.75} />
          {formatTime(seconds)}
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-6 py-10">
        <div className="flex flex-col items-start gap-10 lg:flex-row lg:gap-14">
          <div className="relative">
            {boardComponent}

            {paused && !completed && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 rounded-lg border-2 border-border bg-background/90 backdrop-blur-md z-10">
                <Pause className="h-8 w-8 text-neon-cyan" strokeWidth={1.5} />
                <p className="text-sm text-muted-foreground">Game paused</p>
                <button
                  type="button"
                  onClick={() => setPaused(false)}
                  className="flex items-center gap-2 rounded-lg border border-neon-cyan/40 bg-neon-cyan/10 px-4 py-2 text-sm font-medium text-neon-cyan transition-colors hover:bg-neon-cyan/20"
                >
                  <Play className="h-4 w-4" strokeWidth={1.75} />
                  Resume
                </button>
              </div>
            )}

            {completed && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-5 rounded-lg border-2 border-neon-cyan/30 bg-background/95 backdrop-blur-md z-10">
                <div className="flex flex-col items-center gap-2">
                  <CheckCircle2
                    className="h-12 w-12 text-neon-cyan drop-shadow-[0_0_12px_var(--neon-cyan)]"
                    strokeWidth={1.5}
                  />
                  <p className="text-lg font-semibold text-foreground">
                    {gameState.hitMine ? 'Game Over!' : 'Puzzle Complete!'}
                  </p>
                  <p className="font-mono text-2xl tabular-nums text-neon-cyan">
                    {formatTime(seconds)}
                  </p>
                  <p className="text-xs text-muted-foreground">Time elapsed</p>
                </div>
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={handleNewGame}
                    className="flex items-center gap-2 rounded-lg border border-neon-cyan/40 bg-neon-cyan/10 px-4 py-2 text-sm font-medium text-neon-cyan transition-colors hover:bg-neon-cyan/20"
                  >
                    New Puzzle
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
          Mind Games — a distraction-free arena for logic.
        </p>
      </footer>
    </div>
  )
}
