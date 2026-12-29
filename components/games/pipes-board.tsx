'use client'

import { useCallback } from 'react'
import { cn } from '@/lib/utils'
import type { PipesState, PipeCell } from '@/lib/pipes'
import { rotatePipe, getPipesConflicts, getCurrentConnections } from '@/lib/pipes'
import { useUserSettings } from '@/hooks/useUserSettings'

interface PipesBoardProps {
  state: PipesState
  onStateChange: (state: PipesState) => void
  disabled?: boolean
}

export function PipesBoard(props: PipesBoardProps) {
  const { state } = props
  if (!state?.grid) return null
  return <PipesBoardContent {...props} />
}

function PipesBoardContent({ state, onStateChange, disabled = false }: PipesBoardProps) {
  const { settings } = useUserSettings()
  const conflicts = getPipesConflicts(state)

  const handleCellClick = useCallback((r: number, c: number) => {
    if (disabled) return
    const nextGrid = state.grid.map((row, i) =>
      row.map((cell, j) => {
        if (i === r && j === c) {
          return rotatePipe(cell)
        }
        return cell
      })
    )
    onStateChange({ ...state, grid: nextGrid })
  }, [disabled, state, onStateChange])

  // Calculate filled pipes (BFS from Source)
  const sourceR = Math.floor(state.height / 2)
  const sourceC = Math.floor(state.width / 2)
  
  const filled = new Set<string>()
  const stack = [[sourceR, sourceC]]
  filled.add(`${sourceR},${sourceC}`)
  
  while (stack.length > 0) {
    const [r, c] = stack.pop()!
    const conn = getCurrentConnections(state.grid[r][c])
    
    if (conn.top && r > 0) {
      const nextConn = getCurrentConnections(state.grid[r - 1][c])
      if (nextConn.bottom && !filled.has(`${r - 1},${c}`)) {
        filled.add(`${r - 1},${c}`)
        stack.push([r - 1, c])
      }
    }
    if (conn.right && c < state.width - 1) {
      const nextConn = getCurrentConnections(state.grid[r][c + 1])
      if (nextConn.left && !filled.has(`${r},${c + 1}`)) {
        filled.add(`${r},${c + 1}`)
        stack.push([r, c + 1])
      }
    }
    if (conn.bottom && r < state.height - 1) {
      const nextConn = getCurrentConnections(state.grid[r + 1][c])
      if (nextConn.top && !filled.has(`${r + 1},${c}`)) {
        filled.add(`${r + 1},${c}`)
        stack.push([r + 1, c])
      }
    }
    if (conn.left && c > 0) {
      const nextConn = getCurrentConnections(state.grid[r][c - 1])
      if (nextConn.right && !filled.has(`${r},${c - 1}`)) {
        filled.add(`${r},${c - 1}`)
        stack.push([r, c - 1])
      }
    }
  }

  return (
    <div className="flex flex-col items-center gap-6" role="application" aria-label="Pipes puzzle">
      <div 
        className={cn(
          "grid select-none overflow-hidden rounded-xl border border-border bg-card p-1",
          disabled && "pointer-events-none opacity-50"
        )}
        style={{
          gridTemplateColumns: `repeat(${state.width}, minmax(0, 1fr))`,
          maxWidth: '100%',
          width: `min(100vw - 1.5rem, ${state.width * 3}rem)`
        }}
      >
        {state.grid.map((row, r) => (
          row.map((cell, c) => {
            const hasConflict = !settings?.minimalistPipesUi && (
              conflicts.has(`${r},${c}-top`) ||
              conflicts.has(`${r},${c}-right`) ||
              conflicts.has(`${r},${c}-bottom`) ||
              conflicts.has(`${r},${c}-left`)
            )
              
            const isEmpty = !cell.baseTop && !cell.baseRight && !cell.baseBottom && !cell.baseLeft
            const isSource = r === sourceR && c === sourceC
            const isFilled = filled.has(`${r},${c}`)
            const numConns = [cell.baseTop, cell.baseRight, cell.baseBottom, cell.baseLeft].filter(Boolean).length
            const isEnd = numConns === 1
            
            // Filled  → crisp foreground (adapts to both themes)
            // Conflict → destructive tokens
            // Empty   → soft muted neutral (visible but visually "off")
            const outerFill = hasConflict
              ? 'fill-destructive'
              : isFilled
              ? isSource
                ? 'fill-[var(--pastel-blue-fg)]'
                : 'fill-foreground'
              : 'fill-muted-foreground/25'
            const innerFill = hasConflict
              ? 'fill-destructive/30'
              : isFilled
              ? isSource
                ? 'fill-[var(--pastel-blue)]'
                : 'fill-card'
              : 'fill-muted/80'

            const wOuter = 24
            const rOuter = 12
            const wInner = 14
            const rInner = 7

            return (
              <div
                key={`${r}-${c}`}
                onClick={() => handleCellClick(r, c)}
                className={cn(
                  "relative aspect-square cursor-pointer transition-colors",
                  !isEmpty && "hover:bg-secondary/50",
                  isEmpty && "opacity-20 cursor-default"
                )}
              >
                {!isEmpty && (
                  <svg 
                    className="absolute inset-0 h-full w-full transition-transform duration-200 ease-in-out" 
                    viewBox="0 0 100 100"
                    style={{ transform: `rotate(${cell.rotation}deg)` }}
                  >
                    {/* Outer Layer */}
                    <g className={cn("transition-colors duration-200", outerFill)}>
                      {isSource ? (
                        <circle cx="50" cy="50" r="26" />
                      ) : isEnd ? (
                        <circle cx="50" cy="50" r="20" />
                      ) : (
                        <circle cx="50" cy="50" r={rOuter} />
                      )}
                      {cell.baseTop && <rect x={50 - wOuter/2} y="0" width={wOuter} height="50" />}
                      {cell.baseRight && <rect x="50" y={50 - wOuter/2} width="50" height={wOuter} />}
                      {cell.baseBottom && <rect x={50 - wOuter/2} y="50" width={wOuter} height="50" />}
                      {cell.baseLeft && <rect x="0" y={50 - wOuter/2} width="50" height={wOuter} />}
                    </g>
                    
                    {/* Inner Layer */}
                    <g className={cn("transition-colors duration-200", innerFill)}>
                      {isSource ? (
                        <circle cx="50" cy="50" r="16" />
                      ) : isEnd ? (
                        <circle cx="50" cy="50" r="12" />
                      ) : (
                        <circle cx="50" cy="50" r={rInner} />
                      )}
                      {cell.baseTop && <rect x={50 - wInner/2} y="0" width={wInner} height="50" />}
                      {cell.baseRight && <rect x="50" y={50 - wInner/2} width="50" height={wInner} />}
                      {cell.baseBottom && <rect x={50 - wInner/2} y="50" width={wInner} height="50" />}
                      {cell.baseLeft && <rect x="0" y={50 - wInner/2} width="50" height={wInner} />}
                    </g>
                    
                    {/* Source Dot */}
                    {isSource && (
                      <circle cx="50" cy="50" r="8" className={cn("transition-colors duration-200", isFilled ? 'fill-card' : 'fill-foreground/40')} />
                    )}
                  </svg>
                )}
              </div>
            )
          })
        ))}
      </div>
    </div>
  )
}
