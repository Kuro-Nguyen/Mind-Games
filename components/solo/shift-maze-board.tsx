'use client'

import { useMemo, useCallback } from 'react'
import { cn } from '@/lib/utils'
import type { ShiftMazeState } from '@/lib/shift-maze'
import { shiftGrid } from '@/lib/shift-maze'

// ── Icons ───────────────────────────────────────────────────────────────────

function ArrowUpIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="m18 15-6-6-6 6"/>
    </svg>
  )
}
function ArrowDownIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="m6 9 6 6 6-6"/>
    </svg>
  )
}
function ArrowLeftIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="m15 18-6-6 6-6"/>
    </svg>
  )
}
function ArrowRightIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="m9 18 6-6-6-6"/>
    </svg>
  )
}

// ── Component ───────────────────────────────────────────────────────────────

type ShiftMazeBoardProps = {
  state: ShiftMazeState
  onStateChange: (state: ShiftMazeState) => void
  disabled?: boolean
}

export function ShiftMazeBoard({ state, onStateChange, disabled }: ShiftMazeBoardProps) {
  if (!state?.grid) return null
  const { grid, rows, cols } = state

  // Compute connected pipes from Start node
  const connectedCells = useMemo(() => {
    const connected = new Set<string>()
    let startR = -1, startC = -1

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (grid[r][c].isStart) {
          startR = r; startC = c
          break
        }
      }
    }
    if (startR === -1) return connected

    const queue: [number, number][] = [[startR, startC]]
    connected.add(`${startR},${startC}`)

    while (queue.length > 0) {
      const [r, c] = queue.shift()!
      const cell = grid[r][c]

      if (cell.top && r > 0) {
        if (grid[r - 1][c].bottom && !connected.has(`${r - 1},${c}`)) {
          connected.add(`${r - 1},${c}`)
          queue.push([r - 1, c])
        }
      }
      if (cell.right && c < cols - 1) {
        if (grid[r][c + 1].left && !connected.has(`${r},${c + 1}`)) {
          connected.add(`${r},${c + 1}`)
          queue.push([r, c + 1])
        }
      }
      if (cell.bottom && r < rows - 1) {
        if (grid[r + 1][c].top && !connected.has(`${r + 1},${c}`)) {
          connected.add(`${r + 1},${c}`)
          queue.push([r + 1, c])
        }
      }
      if (cell.left && c > 0) {
        if (grid[r][c - 1].right && !connected.has(`${r},${c - 1}`)) {
          connected.add(`${r},${c - 1}`)
          queue.push([r, c - 1])
        }
      }
    }
    return connected
  }, [grid, rows, cols])

  const handleShift = useCallback(
    (type: 'row' | 'col', index: number, direction: 1 | -1) => {
      if (disabled) return
      onStateChange(shiftGrid(state, type, index, direction))
    },
    [disabled, state, onStateChange]
  )

  const cellSize = Math.max(rows, cols) >= 6 ? 'w-10 h-10 sm:w-12 sm:h-12' : 'w-12 h-12 sm:w-14 sm:h-14'
  const arrowSize = Math.max(rows, cols) >= 6 ? 'w-10 h-6 sm:w-12 sm:h-8' : 'w-12 h-8 sm:w-14 sm:h-10'
  const arrowSideSize = Math.max(rows, cols) >= 6 ? 'w-6 h-10 sm:w-8 sm:h-12' : 'w-8 h-12 sm:w-10 sm:h-14'

  return (
    <div
      className="inline-grid select-none gap-0.5 rounded-xl border border-border bg-card p-2 sm:gap-1 shadow-md"
      style={{ gridTemplateColumns: `auto repeat(${cols}, minmax(0, 1fr)) auto` }}
    >
      {/* ── Top Arrow Row ── */}
      <div /> {/* Top-left empty corner */}
      {Array.from({ length: cols }).map((_, c) => (
        <button
          key={`top-btn-${c}`}
          onClick={() => handleShift('col', c, -1)}
          disabled={disabled}
          className={cn(
            'flex items-center justify-center rounded-md bg-muted/50 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground active:scale-95 disabled:pointer-events-none disabled:opacity-50',
            arrowSize
          )}
          aria-label={`Shift column ${c + 1} up`}
        >
          <ArrowUpIcon className="h-4 w-4" />
        </button>
      ))}
      <div /> {/* Top-right empty corner */}

      {/* ── Middle Grid Rows ── */}
      {grid.map((rowCells, r) => (
        <div key={`row-${r}`} className="contents">
          {/* Left Arrow */}
          <button
            onClick={() => handleShift('row', r, -1)}
            disabled={disabled}
            className={cn(
              'flex items-center justify-center rounded-md bg-muted/50 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground active:scale-95 disabled:pointer-events-none disabled:opacity-50',
              arrowSideSize
            )}
            aria-label={`Shift row ${r + 1} left`}
          >
            <ArrowLeftIcon className="h-4 w-4" />
          </button>

          {/* Maze Cells */}
          {rowCells.map((cell, c) => {
            const isConnected = connectedCells.has(`${r},${c}`)
            const isEmpty = !cell.top && !cell.right && !cell.bottom && !cell.left && !cell.isStart && !cell.isEnd

            let innerColor = 'fill-muted-foreground/30'
            if (cell.isStart) innerColor = 'fill-blue-500 dark:fill-blue-400'
            else if (cell.isEnd) innerColor = 'fill-rose-500 dark:fill-rose-400'
            else if (isConnected) innerColor = 'fill-foreground/90 dark:fill-foreground/80'

            let outerColor = 'fill-transparent'
            if (cell.isStart) outerColor = 'fill-blue-500/20 dark:fill-blue-400/20'
            else if (cell.isEnd) outerColor = 'fill-rose-500/20 dark:fill-rose-400/20'
            else if (isConnected) outerColor = 'fill-foreground/10'

            const wOuter = 36
            const rOuter = 18
            const wInner = 14
            const rInner = 7

            const isFixed = cell.isStart || cell.isEnd

            return (
              <div
                key={cell.id}
                className={cn(
                  'relative flex items-center justify-center rounded-sm border border-foreground/5 transition-transform duration-200 ease-in-out',
                  isFixed ? 'bg-secondary/40 shadow-inner' : 'bg-secondary/20',
                  cellSize
                )}
              >
                {!isEmpty && (
                  <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100">
                    {/* Outer glow/highlight */}
                    <g className={cn("transition-colors duration-300", outerColor)}>
                      {(cell.isStart || cell.isEnd) ? (
                        <circle cx="50" cy="50" r="28" />
                      ) : (
                        <circle cx="50" cy="50" r={rOuter} />
                      )}
                      {cell.top && <rect x={50 - wOuter/2} y="0" width={wOuter} height="50" />}
                      {cell.right && <rect x="50" y={50 - wOuter/2} width="50" height={wOuter} />}
                      {cell.bottom && <rect x={50 - wOuter/2} y="50" width={wOuter} height="50" />}
                      {cell.left && <rect x="0" y={50 - wOuter/2} width="50" height={wOuter} />}
                    </g>
                    
                    {/* Inner pipe */}
                    <g className={cn("transition-colors duration-300", innerColor)}>
                      {(cell.isStart || cell.isEnd) ? (
                        <circle cx="50" cy="50" r="16" />
                      ) : (
                        <circle cx="50" cy="50" r={rInner} />
                      )}
                      {cell.top && <rect x={50 - wInner/2} y="0" width={wInner} height="50" />}
                      {cell.right && <rect x="50" y={50 - wInner/2} width="50" height={wInner} />}
                      {cell.bottom && <rect x={50 - wInner/2} y="50" width={wInner} height="50" />}
                      {cell.left && <rect x="0" y={50 - wInner/2} width="50" height={wInner} />}
                    </g>

                    {cell.isStart && (
                      <circle cx="50" cy="50" r="6" className="fill-background" />
                    )}
                    {cell.isEnd && (
                      <path d="M43 43h14v14H43z" className="fill-background" />
                    )}
                  </svg>
                )}
              </div>
            )
          })}

          {/* Right Arrow */}
          <button
            onClick={() => handleShift('row', r, 1)}
            disabled={disabled}
            className={cn(
              'flex items-center justify-center rounded-md bg-muted/50 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground active:scale-95 disabled:pointer-events-none disabled:opacity-50',
              arrowSideSize
            )}
            aria-label={`Shift row ${r + 1} right`}
          >
            <ArrowRightIcon className="h-4 w-4" />
          </button>
        </div>
      ))}

      {/* ── Bottom Arrow Row ── */}
      <div /> {/* Bottom-left empty corner */}
      {Array.from({ length: cols }).map((_, c) => (
        <button
          key={`bottom-btn-${c}`}
          onClick={() => handleShift('col', c, 1)}
          disabled={disabled}
          className={cn(
            'flex items-center justify-center rounded-md bg-muted/50 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground active:scale-95 disabled:pointer-events-none disabled:opacity-50',
            arrowSize
          )}
          aria-label={`Shift column ${c + 1} down`}
        >
          <ArrowDownIcon className="h-4 w-4" />
        </button>
      ))}
      <div /> {/* Bottom-right empty corner */}
    </div>
  )
}
