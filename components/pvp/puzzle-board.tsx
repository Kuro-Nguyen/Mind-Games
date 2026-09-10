'use client'

import { useCallback, useMemo, useState } from 'react'
import { Undo2, Edit3 } from 'lucide-react'
import { SudokuBoard, type Cell } from '@/components/solo/sudoku-board'
import { NumPad } from '@/components/solo/num-pad'
import { getConflicts, isBoardComplete } from '@/lib/sudoku'
import type { SudokuGrid } from '@/lib/sudoku'
import { cn } from '@/lib/utils'

interface PvpPuzzleBoardProps {
  puzzle: SudokuGrid
  board: SudokuGrid
  onBoardChange: (board: SudokuGrid) => void
  /** Called immediately when the board is validly completed */
  onWin: () => void
  disabled?: boolean
}

type Move = { row: number; col: number; prev: number }

function buildCells(puzzle: SudokuGrid, board: SudokuGrid, notes: Record<string, number[]>): Cell[][] {
  return puzzle.map((row, r) =>
    row.map((given, c) => ({
      value: board[r][c] === 0 ? null : board[r][c],
      given: given !== 0,
      notes: notes[`${r}-${c}`] || [],
    })),
  )
}

export function PvpPuzzleBoard({
  puzzle,
  board,
  onBoardChange,
  onWin,
  disabled = false,
}: PvpPuzzleBoardProps) {
  const [selected, setSelected] = useState<{ row: number; col: number } | null>(null)
  const [history, setHistory] = useState<Move[]>([])
  const [notesMode, setNotesMode] = useState(false)
  const [notes, setNotes] = useState<Record<string, number[]>>({})

  const cells = useMemo(() => buildCells(puzzle, board, notes), [puzzle, board, notes])
  const conflicts = useMemo(() => getConflicts(board), [board])

  // ── Input handlers ─────────────────────────────────────────

  const handleInput = useCallback(
    (value: number) => {
      if (!selected || disabled) return
      const { row, col } = selected
      if (puzzle[row][col] !== 0) return // given cell — immutable

      if (notesMode && board[row][col] === 0) {
        const key = `${row}-${col}`
        const cellNotes = notes[key] || []
        if (cellNotes.includes(value)) {
          setNotes((prev) => ({ ...prev, [key]: cellNotes.filter((n) => n !== value) }))
        } else {
          setNotes((prev) => ({ ...prev, [key]: [...cellNotes, value].sort() }))
        }
        return
      }

      const prev = board[row][col]
      if (prev === value) return // no change

      const next = board.map((r) => [...r])
      next[row][col] = value
      setHistory((h) => [...h, { row, col, prev }])
      onBoardChange(next)
    },
    [selected, disabled, puzzle, board, notesMode, notes, onBoardChange],
  )

  const handleErase = useCallback(() => {
    if (!selected || disabled) return
    const { row, col } = selected
    if (puzzle[row][col] !== 0) return // given cell
    if (board[row][col] === 0) return // already empty

    const prev = board[row][col]
    const next = board.map((r) => [...r])
    next[row][col] = 0
    setHistory((h) => [...h, { row, col, prev }])
    onBoardChange(next)
  }, [selected, disabled, puzzle, board, onBoardChange])

  const handleUndo = useCallback(() => {
    if (history.length === 0 || disabled) return
    const last = history[history.length - 1]
    const next = board.map((r) => [...r])
    next[last.row][last.col] = last.prev
    setHistory((h) => h.slice(0, -1))
    onBoardChange(next)
  }, [history, disabled, board, onBoardChange])

  // ── Keyboard support ────────────────────────────────────────

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (!selected || disabled) return
      const n = parseInt(e.key)
      if (n >= 1 && n <= 9) {
        handleInput(n)
      } else if (e.key === 'n' || e.key === 'N') {
        setNotesMode(m => !m)
      } else if (e.key === 'Backspace' || e.key === 'Delete' || e.key === '0') {
        handleErase()
      } else if (e.key === 'z' && (e.ctrlKey || e.metaKey)) {
        handleUndo()
      }
      // Arrow navigation
      const moves: Record<string, [number, number]> = {
        ArrowUp: [-1, 0],
        ArrowDown: [1, 0],
        ArrowLeft: [0, -1],
        ArrowRight: [0, 1],
      }
      if (moves[e.key]) {
        e.preventDefault()
        const [dr, dc] = moves[e.key]
        setSelected((s) =>
          s
            ? {
                row: Math.max(0, Math.min(8, s.row + dr)),
                col: Math.max(0, Math.min(8, s.col + dc)),
              }
            : { row: 0, col: 0 },
        )
      }
    },
    [selected, disabled, handleInput, handleErase, handleUndo],
  )

  return (
    <div
      className="flex flex-col items-center gap-6"
      onKeyDown={handleKeyDown}
      tabIndex={0}
      // eslint-disable-next-line jsx-a11y/no-noninteractive-element-to-interactive-role
      role="application"
      aria-label="Sudoku puzzle"
    >
      {/* Label */}
      <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-muted-foreground">
        <span className="size-1.5 rounded-full bg-neon-cyan" />
        Classic Sudoku · Blind Race
      </div>

      {/* Board */}
      <div className={cn(disabled && 'pointer-events-none opacity-40')}>
        <SudokuBoard
          board={cells}
          selected={selected}
          conflicts={conflicts}
          onSelect={(r, c) => setSelected({ row: r, col: c })}
        />
      </div>

      {/* Controls */}
      <div className="flex w-full max-w-[324px] flex-col gap-4">
        <NumPad onInput={handleInput} onErase={handleErase} disabled={disabled} />
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setNotesMode(!notesMode)}
            disabled={disabled}
            className={cn(
              'flex flex-1 items-center justify-center gap-2 rounded-xl border border-border py-2.5 text-sm font-medium transition-all',
              notesMode
                ? 'bg-neon-cyan/20 text-neon-cyan border-neon-cyan/50 shadow-[0_0_15px_-3px_var(--neon-cyan)]'
                : 'bg-card/30 text-muted-foreground hover:border-border hover:bg-secondary hover:text-foreground',
              'disabled:cursor-not-allowed disabled:opacity-40',
            )}
          >
            <Edit3 className="h-4 w-4" strokeWidth={1.75} />
            Notes
          </button>
          <button
            type="button"
            onClick={handleUndo}
            disabled={history.length === 0 || disabled}
            className={cn(
              'flex flex-1 items-center justify-center gap-2 rounded-xl border border-border bg-card/30 py-2.5 text-sm font-medium text-muted-foreground transition-all',
              'hover:border-border hover:bg-secondary hover:text-foreground',
              'disabled:cursor-not-allowed disabled:opacity-40',
            )}
          >
            <Undo2 className="h-4 w-4" strokeWidth={1.75} />
            Undo
          </button>
        </div>
      </div>
    </div>
  )
}
