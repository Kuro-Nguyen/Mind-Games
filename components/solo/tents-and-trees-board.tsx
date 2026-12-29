'use client'

import React, { useEffect, useMemo } from 'react'
import { TentsState, getTentsConflicts } from '@/lib/tents-and-trees'
import { TreePine, Tent, X } from 'lucide-react'
import { useGameHistory } from '@/hooks/useGameHistory'

interface TentsAndTreesBoardProps {
  state: TentsState
  disabled?: boolean
  onStateChange?: (newState: TentsState) => void
  onCellClick?: (r: number, c: number) => void
  onUndoStateChange?: (canUndo: boolean, doUndo: () => void) => void
}

export function TentsAndTreesBoard(props: TentsAndTreesBoardProps) {
  const { state } = props
  if (!state || !state.grid || !Array.isArray(state.grid)) return null
  return <TentsAndTreesBoardContent {...props} />
}

function TentsAndTreesBoardContent({ state, disabled, onStateChange, onCellClick, onUndoStateChange }: TentsAndTreesBoardProps) {
  const { pushState, undo, canUndo } = useGameHistory<TentsState>(state)

  useEffect(() => {
    onUndoStateChange?.(canUndo, () => {
      const prevState = undo()
      if (prevState && onStateChange) onStateChange(prevState)
    })
  }, [canUndo, undo, onStateChange, onUndoStateChange])


  const { grid, cols, rowClues, colClues } = state

  const conflicts = useMemo(() => getTentsConflicts(state), [state])

  const handleCellClick = (r: number, c: number) => {
    if (disabled || grid[r]?.[c] === 'tree') return
    onCellClick?.(r, c)
    if (onStateChange) {
      pushState(state)
      const newGrid = [...grid]
      newGrid[r] = [...grid[r]]
      const current = newGrid[r][c]
      if (current === 'empty' || !current) newGrid[r][c] = 'grass'
      else if (current === 'grass') newGrid[r][c] = 'tent'
      else newGrid[r][c] = 'empty'
      onStateChange({ ...state, grid: newGrid })
    }
  }

  // Calculate current tent counts for UI feedback
  const rowCounts = useMemo(() => {
    return grid.map(row => {
      if (!Array.isArray(row)) return 0
      return row.filter(cell => cell === 'tent' || (cell && typeof cell === 'object' && (cell as any).value === 'tent')).length
    })
  }, [grid])

  const colCounts = useMemo(() => {
    const counts = new Array(cols || 0).fill(0)
    if (Array.isArray(grid)) {
      grid.forEach(row => {
        if (Array.isArray(row)) {
          row.forEach((cell, c) => {
            if (cell === 'tent' || (cell && typeof cell === 'object' && (cell as any).value === 'tent')) {
              if (c < counts.length) counts[c]++
            }
          })
        }
      })
    }
    return counts
  }, [grid, cols])

  // grid layout:
  // (0,0) empty | col clues...
  // -------------------------
  // row clues | cells...
  return (
    <div
      className="mx-auto grid max-w-full gap-0.5 sm:gap-1 select-none"
      style={{
        width: cols * 52 + 24,
        gridTemplateColumns: `1.25rem repeat(${cols}, minmax(0, 1fr))`,
      }}
    >
      {/* Top-left empty corner */}
      <div />

      {/* Column Clues */}
      {colClues.map((clue, c) => {
        const isOver = conflicts.overCols.includes(c)
        const isExact = colCounts[c] === clue

        return (
          <div
            key={`col-clue-${c}`}
            className="flex flex-col items-center justify-end pb-2 text-sm font-bold"
          >
            <span className={`transition-colors ${
              isOver ? 'text-pastel-red-fg' : isExact ? 'text-muted-foreground/50' : 'text-foreground'
            }`}>
              {clue}
            </span>
          </div>
        )
      })}

      {/* Rows */}
      {grid.map((row, r) => {
        if (!Array.isArray(row)) return null; // CRITICAL GUARD

        const clue = rowClues[r]
        const isOver = conflicts.overRows.includes(r)
        const isExact = rowCounts[r] === clue

        return (
          <React.Fragment key={`row-${r}`}>
            {/* Row Clue */}
            <div className="flex flex-row items-center justify-end gap-1.5 pr-2 text-sm font-bold">
              <span className={`transition-colors leading-none ${
                isOver ? 'text-pastel-red-fg' : isExact ? 'text-muted-foreground/50' : 'text-foreground'
              }`}>
                {clue}
              </span>
            </div>

            {/* Cells */}
            {row.map((cell, c) => {
              const isTouching = conflicts.touchingTents.some(t => t.r === r && t.c === c)

              return (
                <button
                  type="button"
                  disabled={disabled || cell === 'tree'}
                  aria-label={`${r + 1}, ${c + 1}: ${cell}`}
                  key={`cell-${r}-${c}`}
                  onClick={() => handleCellClick(r, c)}
                  className={`
                    relative flex min-w-0 items-center justify-center aspect-square rounded-md transition-colors cursor-pointer border
                    ${cell === 'tree' ? 'bg-secondary/40 border-secondary cursor-default' : 'bg-background hover:bg-muted border-border'}
                    ${isTouching ? 'ring-2 ring-pastel-red-fg ring-inset bg-pastel-red' : ''}
                  `}
                >
                  {cell === 'tree' && <TreePine className="w-3/4 h-auto max-w-6 text-green-600 dark:text-green-500" />}
                  {cell === 'tent' && <Tent className="w-3/4 h-auto max-w-6 fill-current text-orange-500" />}
                  {cell === 'grass' && <X className="w-2/3 h-auto max-w-4 text-muted-foreground/70" />}
                </button>
              )
            })}
          </React.Fragment>
        )
      })}
    </div>
  )
}
