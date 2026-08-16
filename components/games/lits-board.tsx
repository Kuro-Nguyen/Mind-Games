'use client'

import { useCallback, useMemo } from 'react'
import { cn } from '@/lib/utils'
import type { LITSState } from '@/lib/lits'
import { getLITSConflicts } from '@/lib/lits'

type LITSBoardProps = {
  state: LITSState
  onStateChange: (state: LITSState) => void
  disabled?: boolean
}

// Region color palette using CSS variables for theme compatibility
const REGION_COLORS = [
  'var(--qr-0)', 'var(--qr-1)', 'var(--qr-2)', 'var(--qr-3)',
  'var(--qr-4)', 'var(--qr-5)', 'var(--qr-6)', 'var(--qr-7)',
  'var(--qr-8)', 'var(--qr-9)', 'var(--qr-10)', 'var(--qr-11)',
]

// Shaded pastel palette
const SHADED_COLORS: [string, string][] = [
  ['rgba(167,243,208,0.55)', 'rgba(52,168,108,0.70)'],   // Mint
  ['rgba(254,215,170,0.55)', 'rgba(234,131,58,0.70)'],   // Peach
  ['rgba(221,214,254,0.55)', 'rgba(139,92,246,0.65)'],   // Lavender
  ['rgba(186,230,253,0.55)', 'rgba(14,165,233,0.70)'],   // Blue
  ['rgba(251,207,232,0.50)', 'rgba(236,72,153,0.65)'],   // Pink
  ['rgba(254,240,138,0.48)', 'rgba(202,162,20,0.70)'],   // Sand
  ['rgba(254,202,202,0.50)', 'rgba(239,68,68,0.60)'],    // Rose
  ['rgba(196,181,253,0.50)', 'rgba(124,58,237,0.65)'],   // Purple
  ['rgba(167,243,208,0.45)', 'rgba(16,185,129,0.65)'],   // Emerald
  ['rgba(253,224,71,0.45)', 'rgba(234,179,8,0.65)'],     // Yellow
  ['rgba(165,180,252,0.50)', 'rgba(99,102,241,0.65)'],   // Indigo
  ['rgba(248,180,180,0.50)', 'rgba(220,38,38,0.60)'],    // Red
]

export function LITSBoard({ state, onStateChange, disabled }: LITSBoardProps) {
  if (!state?.grid) return null
  const { grid, width, height } = state
  const conflicts = useMemo(() => getLITSConflicts(state), [state])

  // Count shaded cells per region
  const regionShadedCount = useMemo(() => {
    const counts = new Map<number, number>()
    for (let r = 0; r < height; r++) {
      for (let c = 0; c < width; c++) {
        const rid = grid[r][c].regionId
        if (grid[r][c].shaded) {
          counts.set(rid, (counts.get(rid) || 0) + 1)
        }
      }
    }
    return counts
  }, [grid, width, height])

  const handleCellClick = useCallback(
    (r: number, c: number) => {
      if (disabled) return

      const cell = grid[r][c]
      const rid = cell.regionId
      const currentCount = regionShadedCount.get(rid) || 0

      // Don't allow shading more than 4 cells per region
      if (!cell.shaded && currentCount >= 4) return

      const newGrid = grid.map((row) => row.map((cell) => ({ ...cell })))
      newGrid[r][c] = { ...newGrid[r][c], shaded: !newGrid[r][c].shaded }
      onStateChange({ ...state, grid: newGrid })
    },
    [disabled, grid, state, onStateChange, regionShadedCount],
  )

  const cellSize = width > 11
    ? 'h-7 w-7 sm:h-9 sm:w-9'
    : width > 9
      ? 'h-8 w-8 sm:h-10 sm:w-10'
      : 'h-10 w-10 sm:h-12 sm:w-12'

  return (
    <div
      className="inline-grid overflow-hidden rounded-lg border-2 border-foreground/20 bg-card select-none"
      style={{ gridTemplateColumns: `repeat(${width}, minmax(0, 1fr))` }}
    >
      {grid.map((rowCells, row) =>
        rowCells.map((cell, col) => {
          const key = `${row}-${col}`
          const isConflict = conflicts.has(`${row},${col}`)
          const regionColor = REGION_COLORS[cell.regionId % REGION_COLORS.length]
          const shadedPair = SHADED_COLORS[cell.regionId % SHADED_COLORS.length]
          const count = regionShadedCount.get(cell.regionId) || 0

          // Determine thick borders between different regions
          const topBorder = row > 0 && grid[row - 1][col].regionId !== cell.regionId
          const bottomBorder = row < height - 1 && grid[row + 1][col].regionId !== cell.regionId
          const leftBorder = col > 0 && grid[row][col - 1].regionId !== cell.regionId
          const rightBorder = col < width - 1 && grid[row][col + 1].regionId !== cell.regionId

          return (
            <div
              key={key}
              onClick={() => handleCellClick(row, col)}
              className={cn(
                'relative flex items-center justify-center transition-colors duration-100 cursor-pointer',
                cellSize,
                // Thin default grid lines
                'border-r border-b border-border/30',
                col === width - 1 && 'border-r-0',
                row === height - 1 && 'border-b-0',
              )}
              style={{
                backgroundColor: cell.shaded
                  ? isConflict
                    ? 'var(--pastel-red)'
                    : shadedPair[0]
                  : regionColor,
                // Region borders
                borderTopWidth: topBorder ? '2.5px' : undefined,
                borderTopColor: topBorder ? 'var(--foreground)' : undefined,
                borderTopStyle: topBorder ? 'solid' : undefined,
                borderBottomWidth: bottomBorder ? '2.5px' : undefined,
                borderBottomColor: bottomBorder ? 'var(--foreground)' : undefined,
                borderBottomStyle: bottomBorder ? 'solid' : undefined,
                borderLeftWidth: leftBorder ? '2.5px' : undefined,
                borderLeftColor: leftBorder ? 'var(--foreground)' : undefined,
                borderLeftStyle: leftBorder ? 'solid' : undefined,
                borderRightWidth: rightBorder ? '2.5px' : undefined,
                borderRightColor: rightBorder ? 'var(--foreground)' : undefined,
                borderRightStyle: rightBorder ? 'solid' : undefined,
              }}
            >
              {/* Shaded indicator dot */}
              {cell.shaded && (
                <div
                  className="rounded-full"
                  style={{
                    width: '40%',
                    height: '40%',
                    backgroundColor: isConflict ? 'var(--pastel-red-fg)' : shadedPair[1],
                    opacity: 0.8,
                  }}
                />
              )}

              {/* Region count badge (show on bottom-right of first cell in region) */}
              {cell.shaded && count > 0 && row === 0 && col === 0 && false /* hidden by design */}
            </div>
          )
        }),
      )}
    </div>
  )
}
