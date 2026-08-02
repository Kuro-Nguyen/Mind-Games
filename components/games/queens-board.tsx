'use client'

import { useCallback } from 'react'
import { cn } from '@/lib/utils'
import type { QueensState } from '@/lib/queens'
import { getQueensConflicts } from '@/lib/queens'
import { Crown, X } from 'lucide-react'

interface QueensBoardProps {
  state: QueensState
  onStateChange: (state: QueensState) => void
  disabled?: boolean
}

const REGION_COLORS = [
  'bg-red-950', 'bg-emerald-950', 'bg-blue-950', 'bg-yellow-950',
  'bg-fuchsia-950', 'bg-teal-950', 'bg-orange-950', 'bg-indigo-950',
  'bg-lime-950', 'bg-pink-950', 'bg-cyan-950', 'bg-rose-950'
]

export function QueensBoard({ state, onStateChange, disabled = false }: QueensBoardProps) {
  const conflicts = getQueensConflicts(state)

  const handleCellClick = useCallback((r: number, c: number) => {
    if (disabled) return
    const nextGrid = state.grid.map((row, i) =>
      row.map((cell, j) => {
        if (i === r && j === c) {
          if (!cell.hasQueen && !cell.isCrossed) return { ...cell, isCrossed: true }
          if (cell.isCrossed) return { ...cell, isCrossed: false, hasQueen: true }
          return { ...cell, hasQueen: false }
        }
        return cell
      })
    )
    onStateChange({ ...state, grid: nextGrid })
  }, [disabled, state, onStateChange])

  return (
    <div className="flex flex-col items-center gap-6" role="application" aria-label="Queens puzzle">
      <div 
        className={cn(
          "grid select-none overflow-hidden rounded-xl border-4 border-foreground bg-card",
          disabled && "pointer-events-none opacity-50"
        )}
        style={{
          gridTemplateColumns: `repeat(${state.width}, minmax(0, 1fr))`,
          width: `min(100vw - 3rem, ${state.width * 3.5}rem)`
        }}
      >
        {state.grid.map((row, r) => (
          row.map((cell, c) => {
            const isConflicted = conflicts.has(`${r},${c}`)
            
            // Determine borders
            const borderRight = c < state.width - 1 && state.grid[r][c+1].regionId !== cell.regionId
            const borderBottom = r < state.height - 1 && state.grid[r+1][c].regionId !== cell.regionId
            
            const bgColor = REGION_COLORS[cell.regionId % REGION_COLORS.length]
            
            return (
              <div
                key={`${r}-${c}`}
                onClick={() => handleCellClick(r, c)}
                className={cn(
                  "flex aspect-square cursor-pointer items-center justify-center transition-colors relative",
                  bgColor,
                  "hover:brightness-125",
                  borderRight && "border-r-4 border-r-foreground",
                  borderBottom && "border-b-4 border-b-foreground",
                  !borderRight && c < state.width - 1 && "border-r border-r-border/30",
                  !borderBottom && r < state.height - 1 && "border-b border-b-border/30",
                  isConflicted && "bg-neon-rose/20 ring-inset ring-2 ring-neon-rose z-10"
                )}
              >
                {cell.hasQueen && (
                  <Crown 
                    className={cn(
                      "h-1/2 w-1/2 transition-transform",
                      isConflicted ? "text-neon-rose drop-shadow-[0_0_8px_rgba(244,63,94,0.6)]" : "text-neon-amber drop-shadow-[0_0_8px_rgba(245,158,11,0.6)]"
                    )} 
                    strokeWidth={2.5}
                  />
                )}
                {cell.isCrossed && (
                  <X 
                    className="h-1/3 w-1/3 text-muted-foreground opacity-50"
                    strokeWidth={2}
                  />
                )}
              </div>
            )
          })
        ))}
      </div>
    </div>
  )
}
