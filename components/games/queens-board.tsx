'use client'

import { useCallback, useEffect } from 'react'
import { cn } from '@/lib/utils'
import type { QueensState } from '@/lib/queens'
import { getQueensConflicts } from '@/lib/queens'
import { useGameHistory } from '@/hooks/useGameHistory'

// ── Inline SVG Icons ──────────────────────────────────────────────────────────
function IconCrown({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M3 18h18M3 18l2-8 4.5 4L12 6l2.5 8L19 10l2 8"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function IconX({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}

// ── Region color indices → CSS custom properties (theme-aware via globals.css) ─
// --qr-0..11 defined in :root (warm pastels) and .dark (deep muted) in globals.css
const REGION_COUNT = 12

function getRegionBg(regionId: number): string {
  return `var(--qr-${regionId % REGION_COUNT})`
}

// ── Component ─────────────────────────────────────────────────────────────────
interface QueensBoardProps {
  state: QueensState
  onStateChange: (state: QueensState) => void
  disabled?: boolean
  onUndoStateChange?: (canUndo: boolean, doUndo: () => void) => void
  isSpooky?: boolean
}

export function QueensBoard({ state, onStateChange, disabled = false, onUndoStateChange, isSpooky }: QueensBoardProps) {
  const { pushState, undo, canUndo } = useGameHistory<QueensState>(state)

  useEffect(() => {
    onUndoStateChange?.(canUndo, () => {
      const prevState = undo()
      if (prevState) onStateChange(prevState)
    })
  }, [canUndo, undo, onStateChange, onUndoStateChange])
  if (!state?.grid) return null
  const conflicts = getQueensConflicts(state)

  const handleCellClick = useCallback((r: number, c: number) => {
    if (disabled) return

    pushState(structuredClone(state))

    const nextGrid = state.grid.map((row, i) =>
      row.map((cell, j) => {
        if (i === r && j === c) {
          if (cell.isDark) return cell
          if (!cell.hasQueen && !cell.isCrossed) return { ...cell, isCrossed: true }
          if (cell.isCrossed) return { ...cell, isCrossed: false, hasQueen: true }
          return { ...cell, hasQueen: false }
        }
        return cell
      })
    )
    onStateChange({ ...state, grid: nextGrid })
  }, [disabled, state, onStateChange, pushState])

  return (
    <div className="flex flex-col items-center gap-6" role="application" aria-label="Queens puzzle">
      <div
        className={cn(
          "grid select-none overflow-hidden rounded-lg border-2 border-foreground/20",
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

            const borderRight = c < state.width - 1 && state.grid[r][c + 1].regionId !== cell.regionId
            const borderBottom = r < state.height - 1 && state.grid[r + 1][c].regionId !== cell.regionId

            return (
              <div
                key={`${r}-${c}`}
                onClick={() => handleCellClick(r, c)}
                className={cn(
                  "flex aspect-square items-center justify-center transition-colors relative",
                  !cell.isDark && "cursor-pointer hover:brightness-110",
                  cell.isDark && "bg-black/40 border border-purple-500/20 backdrop-blur-sm",
                  borderRight && "border-r-2 border-r-foreground/25",
                  borderBottom && "border-b-2 border-b-foreground/25",
                  !borderRight && c < state.width - 1 && "border-r border-r-border/30",
                  !borderBottom && r < state.height - 1 && "border-b border-b-border/30",
                  isConflicted && "ring-inset ring-1 ring-[var(--pastel-red-fg)]/50 z-10"
                )}
                style={{
                  backgroundColor: cell.isDark
                    ? undefined
                    : isConflicted
                    ? 'var(--pastel-red)'
                    : getRegionBg(cell.regionId),
                }}
              >
                {cell.hasQueen && (
                  isSpooky ? (
                    <span className={cn(
                      "text-2xl sm:text-3xl transition-transform select-none drop-shadow-lg",
                      isConflicted ? "opacity-50 grayscale contrast-150" : "opacity-100"
                    )}>
                      🧛
                    </span>
                  ) : (
                    <IconCrown
                      className={cn(
                        "h-1/2 w-1/2 transition-transform",
                        isConflicted ? "text-[var(--pastel-red-fg)]" : "text-primary"
                      )}
                    />
                  )
                )}
                {cell.isDark && (
                  <span className="text-xl sm:text-2xl opacity-90 drop-shadow-md select-none flex items-center justify-center">🧄</span>
                )}
                {cell.isCrossed && (
                  <IconX className="h-1/3 w-1/3 text-foreground/40" />
                )}
              </div>
            )
          })
        ))}
      </div>
    </div>
  )
}
