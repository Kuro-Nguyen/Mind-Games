'use client'

import { useCallback, useMemo, useState, useEffect } from 'react'
import { useLanguage } from '@/components/language-provider'
import { cn } from '@/lib/utils'
import type { FutoshikiState } from '@/lib/futoshiki'
import { getFutoshikiConflicts } from '@/lib/futoshiki'
import { useGameHistory } from '@/hooks/useGameHistory'

type FutoshikiBoardProps = {
  state: FutoshikiState
  onStateChange: (state: FutoshikiState) => void
  disabled?: boolean
  onUndoStateChange?: (canUndo: boolean, doUndo: () => void) => void
}

export function FutoshikiBoard(props: FutoshikiBoardProps) {
  const { state } = props
  if (!state?.grid || !state?.inequalities) return null
  return <FutoshikiBoardContent {...props} />
}

function FutoshikiBoardContent({ state, onStateChange, disabled, onUndoStateChange }: FutoshikiBoardProps) {
  const { t } = useLanguage()
  const { pushState, undo, canUndo } = useGameHistory<FutoshikiState>(state)

  useEffect(() => {
    onUndoStateChange?.(canUndo, () => {
      const prevState = undo()
      if (prevState) onStateChange(prevState)
    })
  }, [canUndo, undo, onStateChange, onUndoStateChange])
  const { grid, inequalities, size } = state
  const [selected, setSelected] = useState<{ r: number; c: number } | null>(null)
  const conflicts = useMemo(() => getFutoshikiConflicts(state), [state])

  // Build inequality lookup maps for rendering
  const hIneq = useMemo(() => {
    const map = new Map<string, '<' | '>'>()
    for (const ineq of inequalities) {
      if (ineq.r1 === ineq.r2) {
        // Horizontal: same row
        const leftC = Math.min(ineq.c1, ineq.c2)
        const key = `${ineq.r1},${leftC}`
        if (ineq.c1 < ineq.c2) {
          map.set(key, ineq.type) // left [type] right
        } else {
          map.set(key, ineq.type === '<' ? '>' : '<') // reverse
        }
      }
    }
    return map
  }, [inequalities])

  const vIneq = useMemo(() => {
    const map = new Map<string, '<' | '>'>()
    for (const ineq of inequalities) {
      if (ineq.c1 === ineq.c2) {
        // Vertical: same column
        const topR = Math.min(ineq.r1, ineq.r2)
        const key = `${topR},${ineq.c1}`
        if (ineq.r1 < ineq.r2) {
          map.set(key, ineq.type) // top [type] bottom  →  ∨ or ∧
        } else {
          map.set(key, ineq.type === '<' ? '>' : '<')
        }
      }
    }
    return map
  }, [inequalities])

  const handleCellClick = useCallback(
    (r: number, c: number) => {
      if (disabled || grid[r][c].isGiven) return
      setSelected({ r, c })
    },
    [disabled, grid],
  )

  const handleInput = useCallback(
    (value: number | null) => {
      if (!selected || disabled) return
      const { r, c } = selected
      if (grid[r][c].isGiven) return

      pushState(structuredClone(state))

      const newGrid = grid.map((row) => row.map((cell) => ({ ...cell })))
      newGrid[r][c] = { ...newGrid[r][c], value }
      onStateChange({ ...state, grid: newGrid })
    },
    [selected, disabled, grid, state, onStateChange, pushState],
  )

  // Keyboard input
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (!selected || disabled) return

      if (e.key >= '1' && e.key <= String(size)) {
        handleInput(parseInt(e.key))
      } else if (e.key === 'Backspace' || e.key === 'Delete' || e.key === '0') {
        handleInput(null)
      } else if (e.key.startsWith('Arrow')) {
        e.preventDefault()
        const { r, c } = selected
        if (e.key === 'ArrowUp' && r > 0) setSelected({ r: r - 1, c })
        if (e.key === 'ArrowDown' && r < size - 1) setSelected({ r: r + 1, c })
        if (e.key === 'ArrowLeft' && c > 0) setSelected({ r, c: c - 1 })
        if (e.key === 'ArrowRight' && c < size - 1) setSelected({ r, c: c + 1 })
      }
    },
    [selected, disabled, size, handleInput],
  )

  const cellText = size > 7 ? 'text-base sm:text-lg' : 'text-lg sm:text-xl'
  const columns = `repeat(${size - 1}, minmax(0, 1fr) minmax(0, 0.48fr)) minmax(0, 1fr)`
  const canInput = selected && !grid[selected.r][selected.c].isGiven && !disabled

  return (
    <div
      className="mx-auto max-w-full rounded-xl border border-border bg-card p-2 sm:p-4 select-none focus-visible:outline-2"
      style={{ width: Math.min(560, size * 84) }}
      tabIndex={0}
      onKeyDown={handleKeyDown}
    >
      {/* Grid with inequality signs between cells */}
      <div className="grid aspect-square" style={{ gridTemplateRows: columns }}>
        {Array.from({ length: size * 2 - 1 }, (_, rowIdx) => {
          const isDataRow = rowIdx % 2 === 0
          const r = Math.floor(rowIdx / 2)

          return (
            <div key={rowIdx} className="grid" style={{ gridTemplateColumns: columns }}>
              {Array.from({ length: size * 2 - 1 }, (_, colIdx) => {
                const isDataCol = colIdx % 2 === 0
                const c = Math.floor(colIdx / 2)

                if (isDataRow && isDataCol) {
                  // Data cell
                  const cell = grid[r][c]
                  const isSelected = selected?.r === r && selected?.c === c
                  const isConflict = conflicts.has(`${r},${c}`)

                  return (
                    <div
                      key={colIdx}
                      onClick={() => handleCellClick(r, c)}
                      className={cn(
                        'flex items-center justify-center rounded-md font-bold tabular-nums transition-colors duration-100 cursor-pointer border',
                        cellText,
                        cell.isGiven
                          ? 'bg-secondary/60 border-border text-foreground cursor-default font-black'
                          : isConflict && cell.value !== null
                            ? 'bg-[var(--pastel-red)]/60 border-[var(--pastel-red-fg)]/30 text-[var(--pastel-red-fg)]'
                            : isSelected
                              ? 'bg-primary/10 border-foreground/30 text-foreground ring-1 ring-foreground/20'
                              : cell.value !== null
                                ? 'bg-card border-border/60 text-foreground'
                                : 'bg-card border-foreground/15 text-muted-foreground hover:border-foreground/20',
                      )}
                    >
                      {cell.value ?? ''}
                    </div>
                  )
                }

                if (isDataRow && !isDataCol) {
                  // Horizontal inequality between (r, c) and (r, c+1)
                  const ineqKey = `${r},${c}`
                  const ineqType = hIneq.get(ineqKey)

                  return (
                    <div
                      key={colIdx}
                      className={cn(
                        'flex items-center justify-center text-muted-foreground font-semibold select-none',
                      )}
                    >
                      {ineqType === '<' && (
                        <span className="text-foreground/75 text-xs sm:text-sm leading-none">&lt;</span>
                      )}
                      {ineqType === '>' && (
                        <span className="text-foreground/75 text-xs sm:text-sm leading-none">&gt;</span>
                      )}
                    </div>
                  )
                }

                if (!isDataRow && isDataCol) {
                  // Vertical inequality between (r, c) and (r+1, c)
                  const ineqKey = `${r},${c}`
                  const ineqType = vIneq.get(ineqKey)

                  return (
                    <div
                      key={colIdx}
                      className={cn(
                        'flex items-center justify-center text-muted-foreground font-semibold select-none',
                      )}
                    >
                      {ineqType === '<' && (
                        <span className="text-foreground/75 text-xs sm:text-sm leading-none font-mono">^</span>
                      )}
                      {ineqType === '>' && (
                        <span className="text-foreground/75 text-xs sm:text-sm leading-none font-mono">v</span>
                      )}
                    </div>
                  )
                }

                // Corner gap
                return <div key={colIdx} />
              })}
            </div>
          )
        })}
      </div>

      {/* Number input buttons */}
      <div className="mt-3 flex justify-center gap-1 sm:gap-2">
        {Array.from({ length: size }, (_, i) => (
          <button
            key={i + 1}
            type="button"
            disabled={!canInput}
            onClick={() => handleInput(i + 1)}
            className="flex h-11 min-w-0 flex-1 max-w-12 disabled:opacity-50 items-center justify-center rounded-md border border-border bg-card text-sm font-semibold text-foreground transition-colors hover:bg-secondary/60 active:scale-95"
          >
            {i + 1}
          </button>
        ))}
        <button
          type="button"
          disabled={!canInput}
          aria-label={t('game.erase')}
          onClick={() => handleInput(null)}
          className="flex h-11 min-w-0 flex-1 max-w-12 disabled:opacity-50 items-center justify-center rounded-md border border-border bg-card text-xs font-medium text-muted-foreground transition-colors hover:bg-secondary/60 active:scale-95"
        >
          ✕
        </button>
      </div>
    </div>
  )
}
