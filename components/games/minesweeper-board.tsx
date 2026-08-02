'use client'

import { cn } from '@/lib/utils'
import type { MinesweeperBoard as BoardState } from '@/lib/minesweeper'
import { Flag, Bomb } from 'lucide-react'

type MinesweeperBoardProps = {
  board: BoardState
  onReveal: (row: number, col: number) => void
  onFlag: (row: number, col: number) => void
  disabled?: boolean
  totalMines?: number
}

const numColors: Record<number, string> = {
  1: 'text-blue-400',
  2: 'text-green-400',
  3: 'text-red-400',
  4: 'text-purple-400',
  5: 'text-yellow-400',
  6: 'text-neon-cyan',
  7: 'text-white',
  8: 'text-gray-400',
}

export function MinesweeperBoard({ board, onReveal, onFlag, disabled, totalMines }: MinesweeperBoardProps) {
  const rows = board.length
  const cols = board[0]?.length || 0
  const flagsCount = board.flat().filter(c => c.isFlagged).length

  return (
    <div className="flex flex-col gap-4 items-center">
      {totalMines !== undefined && (
        <div className="flex items-center gap-2 rounded-full border border-neon-rose/30 bg-neon-rose/10 px-3 py-1 text-sm font-medium text-neon-rose drop-shadow-[0_0_8px_var(--neon-rose)]">
          <Bomb className="h-4 w-4" />
          {totalMines - flagsCount}
        </div>
      )}
      <div 
        className="inline-grid overflow-hidden rounded-lg border-2 border-border bg-background shadow-[0_0_60px_-15px_var(--neon-cyan)]"
        style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
      >
      {board.map((rowCells, row) =>
        rowCells.map((cell, col) => {
          const key = `${row}-${col}`
          
          return (
            <button
              key={key}
              type="button"
              disabled={disabled}
              onClick={() => {
                if (!cell.isFlagged) {
                  onReveal(row, col)
                }
              }}
              onContextMenu={(e) => {
                e.preventDefault()
                onFlag(row, col)
              }}
              aria-label={`Row ${row + 1}, column ${col + 1}`}
              className={cn(
                'relative flex aspect-square items-center justify-center font-bold tabular-nums transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-neon-cyan/60 focus-visible:ring-inset border-r border-b border-border/40',
                cols > 20 ? 'h-6 w-6 sm:h-8 sm:w-8 text-xs sm:text-sm' : 'h-8 w-8 sm:h-10 sm:w-10 text-base sm:text-lg',
                col === cols - 1 && 'border-r-0',
                row === rows - 1 && 'border-b-0',
                cell.isRevealed
                  ? 'bg-white/[0.03]'
                  : 'bg-white/[0.08] hover:bg-white/[0.12] shadow-sm',
                cell.isRevealed && cell.isMine && 'bg-neon-rose/20 text-neon-rose',
              )}
            >
              {cell.isRevealed ? (
                cell.isMine ? (
                  <Bomb className="h-5 w-5" strokeWidth={2} />
                ) : cell.adjacentMines > 0 ? (
                  <span className={numColors[cell.adjacentMines]}>
                    {cell.adjacentMines}
                  </span>
                ) : null
              ) : cell.isFlagged ? (
                <Flag className="h-5 w-5 text-neon-cyan" strokeWidth={2.5} />
              ) : null}
            </button>
          )
        }),
      )}
      </div>
    </div>
  )
}
