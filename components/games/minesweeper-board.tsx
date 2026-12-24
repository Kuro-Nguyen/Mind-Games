'use client'

import { useState } from 'react'
import { useLanguage } from '@/components/language-provider'
import { cn } from '@/lib/utils'
import type { MinesweeperBoard as BoardState } from '@/lib/minesweeper'
import { Pickaxe, Flag } from 'lucide-react'

// ── Inline SVG Icons ──────────────────────────────────────────────────────────
function IconFlag({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path d="M4 21V4" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
      <path d="M4 4l12 4-12 4" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" fill="currentColor" fillOpacity="0.2" />
    </svg>
  )
}

function IconBomb({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <circle cx="11" cy="13" r="7" fill="currentColor" />
      <path d="M11 6V4M15 5l2-2M17.5 8.5l2-2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <circle cx="8.5" cy="10.5" r="1.5" fill="white" opacity="0.8" />
    </svg>
  )
}

// ── Digit color map — stays semantic for accessibility ────────────────────────
// Digit colors — blue/green/red semantics are legible in both themes
// 7 changed from text-white (invisible on cream) to text-foreground
const numColors: Record<number, string> = {
  1: 'text-blue-500',
  2: 'text-green-600',
  3: 'text-red-500',
  4: 'text-purple-600',
  5: 'text-yellow-600',
  6: 'text-teal-600',
  7: 'text-foreground',
  8: 'text-muted-foreground',
}

// ── Component ─────────────────────────────────────────────────────────────────
type MinesweeperBoardProps = {
  board: BoardState
  onReveal: (row: number, col: number) => void
  onFlag: (row: number, col: number) => void
  disabled?: boolean
  totalMines?: number
}

export function MinesweeperBoard({ board, onReveal, onFlag, disabled, totalMines }: MinesweeperBoardProps) {
  const { t } = useLanguage()
  const [touchMode, setTouchMode] = useState<'dig' | 'flag'>('dig')

  if (!board) return null
  const rows = board.length
  const cols = board[0]?.length || 0
  const flagsCount = board.flat().filter(c => c?.isFlagged).length

  return (
    <div className="flex flex-col gap-3 items-center w-full max-w-full">
      <div className="flex items-center justify-center gap-2 sm:gap-4">
        {totalMines !== undefined && (
          <div className="flex items-center gap-2 rounded-lg border border-border bg-card px-2 py-2 text-sm font-medium tabular-nums text-foreground">
            <IconBomb className="h-4 w-4" />
            {totalMines - flagsCount}
          </div>
        )}
        {/* Touch Mode Toggle */}
        <div className="flex justify-center gap-2 bg-card border border-border p-1 rounded-lg w-max mx-auto shadow-sm">
          <button
            aria-pressed={touchMode === 'dig'}
            onClick={() => setTouchMode('dig')}
            disabled={disabled}
            className={cn(
              'flex items-center gap-1.5 px-2.5 sm:px-4 py-2 rounded-md font-medium transition-colors text-sm',
              touchMode === 'dig' ? 'bg-secondary text-foreground shadow-sm' : 'text-muted-foreground hover:bg-secondary/50 hover:text-foreground'
            )}
          >
            <Pickaxe className="w-4 h-4"/> {t('game.dig')}
          </button>
          <button
            aria-pressed={touchMode === 'flag'}
            onClick={() => setTouchMode('flag')}
            disabled={disabled}
            className={cn(
              'flex items-center gap-1.5 px-2.5 sm:px-4 py-2 rounded-md font-medium transition-colors text-sm',
              touchMode === 'flag' ? 'bg-[var(--pastel-red)]/20 text-[var(--pastel-red-fg)] shadow-sm' : 'text-muted-foreground hover:bg-secondary/50 hover:text-foreground'
            )}
          >
            <Flag className="w-4 h-4"/> {t('game.flag')}
          </button>
        </div>
      </div>
      <div className="w-full max-w-full overflow-x-auto overscroll-x-contain pb-1 flex">
        <div
          className="mx-auto grid overflow-hidden rounded-lg border border-border bg-card shrink-0"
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
                    if (touchMode === 'flag') {
                      onFlag(row, col)
                    } else if (!cell.isFlagged) {
                      onReveal(row, col)
                    }
                  }}
                  onContextMenu={(e) => {
                    e.preventDefault()
                    onFlag(row, col)
                  }}
                  aria-label={`Row ${row + 1}, column ${col + 1}`}
                  className={cn(
                    'shrink-0 relative flex aspect-square items-center justify-center font-bold tabular-nums transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:ring-inset border-r border-b border-border/40',
                    cols > 20 ? 'size-6 xl:size-[clamp(24px,3svh,30px)] text-xs sm:text-sm' : cols > 9 ? 'size-6 sm:size-9 text-sm' : 'size-8 sm:size-10 text-base sm:text-lg',
                    col === cols - 1 && 'border-r-0',
                    row === rows - 1 && 'border-b-0',
                    cell.isRevealed
                      ? 'bg-foreground/[0.03]'
                      : 'bg-foreground/[0.07] hover:bg-foreground/[0.11] shadow-sm',
                    cell.isRevealed && cell.isMine && 'bg-red-500 dark:bg-red-600 text-white border-transparent',
                  )}
                >
                  {cell.isRevealed ? (
                    cell.isMine ? (
                      <IconBomb className="h-5 w-5" />
                    ) : cell.adjacentMines > 0 ? (
                      <span className={numColors[cell.adjacentMines]}>
                        {cell.adjacentMines}
                      </span>
                    ) : null
                  ) : cell.isFlagged ? (
                    <IconFlag className="h-5 w-5 text-foreground" />
                  ) : null}
                </button>
              )
            }),
          )}
        </div>
      </div>
    </div>
  )
}
