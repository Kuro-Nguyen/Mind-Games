'use client'

import { useMemo, useCallback } from 'react'
import { X } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { LightUpState } from '@/lib/light-up'
import { getLightUpConflicts, computeIllumination, applyIllumination } from '@/lib/light-up'
import { useGameHistory } from '@/hooks/useGameHistory'
import { useEffect } from 'react'

// ── Bulb SVG ─────────────────────────────────────────────────────────────────

function BulbIcon({ conflicted, isSpooky }: { conflicted?: boolean; isSpooky?: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className="w-[55%] h-[55%] drop-shadow-sm"
      aria-hidden="true"
    >
      {/* Glow ring */}
      <circle
        cx="12"
        cy="10"
        r="5.5"
        fill={conflicted ? 'var(--destructive-foreground, #FCA5A5)' : isSpooky ? '#F97316' : '#FFD700'}
        opacity={0.85}
      />
      {/* Filament */}
      <path
        d="M10.5 17.5h3M11.25 19.5h1.5"
        stroke={conflicted ? '#991B1B' : isSpooky ? '#C2410C' : '#B8860B'}
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      {/* Base of bulb */}
      <path
        d="M9.5 15.5c0 0-1-1.5-1-3.5a3.5 3.5 0 0 1 7 0c0 2-1 3.5-1 3.5H9.5Z"
        fill={conflicted ? 'var(--destructive-foreground, #FCA5A5)' : isSpooky ? '#FDBA74' : '#FFF176'}
        stroke={conflicted ? '#991B1B' : isSpooky ? '#C2410C' : '#B8860B'}
        strokeWidth="1"
      />
    </svg>
  )
}

// ── Types ─────────────────────────────────────────────────────────────────────

type LightUpBoardProps = {
  state: LightUpState
  onStateChange: (state: LightUpState) => void
  disabled?: boolean
  onUndoStateChange?: (canUndo: boolean, doUndo: () => void) => void
}

// ── Cell size by grid dimension ───────────────────────────────────────────────

function getCellSize(dim: number): string {
  if (dim >= 14) return 'h-7 w-7 sm:h-9 sm:w-9'
  if (dim >= 10) return 'h-8 w-8 sm:h-10 sm:w-10'
  return 'h-10 w-10 sm:h-12 sm:w-12'
}

// ── Board component ───────────────────────────────────────────────────────────

export function LightUpBoard({ state, onStateChange, disabled, onUndoStateChange }: LightUpBoardProps) {
  const { pushState, undo, canUndo } = useGameHistory<LightUpState>(state)

  useEffect(() => {
    onUndoStateChange?.(canUndo, () => {
      const prevState = undo()
      if (prevState) onStateChange(prevState)
    })
  }, [canUndo, undo, onStateChange, onUndoStateChange])

  if (!state?.grid) return null

  const { rows, cols } = state

  // Compute derived display state
  const displayState = useMemo(() => applyIllumination(state), [state])
  const conflicts = useMemo(() => getLightUpConflicts(state), [state])
  const litSet = useMemo(
    () => computeIllumination(state.grid, rows, cols),
    [state.grid, rows, cols]
  )

  const handleCellClick = useCallback(
    (r: number, c: number) => {
      if (disabled) return
      const cell = state.grid[r][c]
      if (cell.type === 'black' || cell.isGrave) return  // cannot interact with walls or graves

      pushState(structuredClone(state))

      // Toggle bulb
      const newGrid = state.grid.map((row) => row.map((cell) => ({ ...cell })))
      newGrid[r][c] = { 
        ...newGrid[r][c], 
        hasBulb: !newGrid[r][c].hasBulb,
        hasX: false // clear X when placing/removing bulb via left click
      }
      onStateChange({ ...state, grid: newGrid })
    },
    [disabled, state, onStateChange, pushState]
  )

  const handleRightClick = useCallback(
    (r: number, c: number) => {
      if (disabled) return
      const cell = state.grid[r][c]
      if (cell.type === 'black' || cell.isGrave) return

      pushState(structuredClone(state))

      // Toggle X
      const newGrid = state.grid.map((row) => row.map((cell) => ({ ...cell })))
      const willHaveX = !newGrid[r][c].hasX
      newGrid[r][c] = {
        ...newGrid[r][c],
        hasX: willHaveX,
        hasBulb: false // clear bulb when right-clicking
      }
      onStateChange({ ...state, grid: newGrid })
    },
    [disabled, state, onStateChange, pushState]
  )

  const cellSize = getCellSize(Math.max(rows, cols))

  return (
    <div
      className="inline-grid select-none overflow-hidden rounded-lg border-2 border-foreground/25 bg-card shadow-md"
      style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
      role="grid"
      aria-label="Light Up puzzle grid"
    >
      {displayState.grid.map((rowCells, row) =>
        rowCells.map((cell, col) => {
          const key = `${row}-${col}`
          const conflictKey = `${row},${col}`
          const isConflict = conflicts.has(conflictKey)
          const isLit = litSet.has(conflictKey)

          if (cell.type === 'black') {
            // ── Wall cell ──────────────────────────────────────────────────
            return (
              <div
                key={key}
                role="gridcell"
                aria-label={
                  cell.clue >= 0
                    ? `Wall with clue ${cell.clue}`
                    : 'Wall'
                }
                className={cn(
                  'relative flex items-center justify-center',
                  'border-r border-b border-foreground/10',
                  col === cols - 1 && 'border-r-0',
                  row === rows - 1 && 'border-b-0',
                  cellSize,
                  isConflict
                    ? 'bg-[var(--pastel-red)]'
                    : 'bg-foreground/85 dark:bg-foreground/80'
                )}
              >
                {cell.clue >= 0 && (
                  <span
                    className={cn(
                      'text-xs font-bold leading-none tabular-nums',
                      isConflict
                        ? 'text-[var(--pastel-red-fg)]'
                        : 'text-background'
                    )}
                  >
                    {cell.clue}
                  </span>
                )}
              </div>
            )
          }

          // ── White cell ────────────────────────────────────────────────────
          return (
            <div
              key={key}
              role="gridcell"
              aria-label={
                cell.hasBulb
                  ? `Bulb at row ${row + 1}, column ${col + 1}`
                  : `Empty cell at row ${row + 1}, column ${col + 1}`
              }
              aria-pressed={cell.hasBulb}
              onClick={() => handleCellClick(row, col)}
              onContextMenu={(e) => {
                e.preventDefault()
                handleRightClick(row, col)
              }}
              className={cn(
                'relative flex cursor-pointer items-center justify-center transition-colors duration-100',
                'border-r border-b border-foreground/10',
                col === cols - 1 && 'border-r-0',
                row === rows - 1 && 'border-b-0',
                cellSize,
                // Conflict takes priority
                (cell.hasBulb || cell.isGrave) && isConflict && 'bg-[var(--pastel-red)]/70 ring-1 ring-inset ring-[var(--pastel-red-fg)]/50',
                // Illuminated (not conflicted)
                !isConflict && isLit && !cell.hasBulb && (state.isSpooky ? 'bg-orange-500/20 dark:bg-orange-500/10' : 'bg-amber-200/60 dark:bg-amber-400/20'),
                // Bulb cell (not conflicted)
                !isConflict && cell.hasBulb && !cell.isGrave && (state.isSpooky ? 'bg-orange-200/50 dark:bg-orange-900/30' : 'bg-yellow-100 dark:bg-yellow-900/30'),
                // Plain white cell
                !isConflict && !isLit && !cell.hasBulb && 'bg-card hover:bg-muted/50',
                disabled && 'cursor-default',
              )}
            >
              {cell.isGrave && <span className="text-xl sm:text-2xl drop-shadow-md z-10 select-none flex items-center justify-center">🪦</span>}
              {cell.hasBulb && <BulbIcon conflicted={isConflict} isSpooky={state.isSpooky} />}

              {/* Subtle illumination indicator dot for empty lit cells */}
              {!cell.hasBulb && !cell.hasX && isLit && !isConflict && (
                <div
                  className={cn("h-1.5 w-1.5 rounded-full", state.isSpooky ? "bg-orange-500/70" : "bg-amber-400/70 dark:bg-amber-300/50")}
                  aria-hidden="true"
                />
              )}

              {/* X marker */}
              {!cell.hasBulb && cell.hasX && (
                <X className="w-[45%] h-[45%] text-muted-foreground/40" strokeWidth={2.5} />
              )}
            </div>
          )
        })
      )}
    </div>
  )
}
