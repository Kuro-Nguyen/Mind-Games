'use client'

import React, { useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { TentsState, TentsCell, getTentsConflicts } from '@/lib/tents-and-trees'
import { TreePine, Tent, X } from 'lucide-react'
import { useGameHistory } from '@/hooks/useGameHistory'
import { useEffect } from 'react'

interface TentsAndTreesBoardProps {
  state: TentsState
  disabled?: boolean
  onStateChange?: (newState: TentsState) => void
  onCellClick?: (r: number, c: number) => void
  onUndoStateChange?: (canUndo: boolean, doUndo: () => void) => void
}

export function TentsAndTreesBoard({ state, disabled, onStateChange, onCellClick, onUndoStateChange }: TentsAndTreesBoardProps) {
  const { pushState, undo, canUndo } = useGameHistory<TentsState>(state)

  useEffect(() => {
    onUndoStateChange?.(canUndo, () => {
      const prevState = undo()
      if (prevState && onStateChange) onStateChange(prevState)
    })
  }, [canUndo, undo, onStateChange, onUndoStateChange])

  if (!state || !state.grid || !Array.isArray(state.grid)) return null

  const { grid, rows, cols, rowClues, colClues } = state

  const conflicts = useMemo(() => {
    if (!state || !state.grid || !Array.isArray(state.grid)) {
      return { overRows: [], overCols: [], touchingTents: [] }
    }
    return getTentsConflicts(state)
  }, [state])

  const handleCellClick = (r: number, c: number) => {
    if (disabled || grid[r]?.[c] === 'tree') return
    onCellClick?.(r, c)
    if (onStateChange) {
      pushState(structuredClone(state))
      const newGrid = grid.map((row) => [...row])
      const current = newGrid[r][c]
      if (current === 'empty' || !current) newGrid[r][c] = 'grass'
      else if (current === 'grass') newGrid[r][c] = 'tent'
      else if (current === 'tent' && !!state.rowWolves) newGrid[r][c] = 'wolf'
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

  const wolfRowCounts = useMemo(() => {
    return grid.map(row => {
      if (!Array.isArray(row)) return 0
      return row.filter(cell => cell === 'wolf' || (cell && typeof cell === 'object' && (cell as any).value === 'wolf')).length
    })
  }, [grid])

  const wolfColCounts = useMemo(() => {
    const counts = new Array(cols || 0).fill(0)
    if (Array.isArray(grid)) {
      grid.forEach(row => {
        if (Array.isArray(row)) {
          row.forEach((cell, c) => {
            if (cell === 'wolf' || (cell && typeof cell === 'object' && (cell as any).value === 'wolf')) {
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
      className="inline-grid gap-1 select-none"
      style={{
        gridTemplateColumns: `auto repeat(${cols}, minmax(1.5rem, 3rem))`,
      }}
    >
      {/* Top-left empty corner */}
      <div />

      {/* Column Clues */}
      {colClues.map((clue, c) => {
        const isOver = conflicts.overCols.includes(c)
        const isExact = colCounts[c] === clue
        const isSpooky = !!state.colWolves

        return (
          <div
            key={`col-clue-${c}`}
            className="flex flex-col items-center justify-end pb-2 text-sm font-bold"
          >
            {isSpooky && state.colWolves && (
              <span className={`text-xs ${
                (conflicts.overWolfCols || []).includes(c) ? 'text-purple-500 animate-pulse' : wolfColCounts[c] === state.colWolves[c] ? 'text-purple-900/50' : 'text-purple-700'
              }`}>
                {state.colWolves[c]}
              </span>
            )}
            <span className={`transition-colors ${
              isOver ? 'text-destructive animate-pulse' : isExact ? 'text-muted-foreground/50' : 'text-foreground'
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
              {!!state.rowWolves && (
                <span className={`text-xs leading-none ${
                  (conflicts.overWolfRows || []).includes(r) ? 'text-purple-500 animate-pulse' : wolfRowCounts[r] === state.rowWolves[r] ? 'text-purple-900/50' : 'text-purple-700'
                }`}>
                  {state.rowWolves[r]}
                </span>
              )}
              <span className={`transition-colors leading-none ${
                isOver ? 'text-destructive animate-pulse' : isExact ? 'text-muted-foreground/50' : 'text-foreground'
              }`}>
                {clue}
              </span>
            </div>

            {/* Cells */}
            {row.map((cell, c) => {
              const isTouching = conflicts.touchingTents.some(t => t.r === r && t.c === c)
              const isInvalidWolf = conflicts.invalidWolves?.some(t => t.r === r && t.c === c)

              return (
                <div
                  key={`cell-${r}-${c}`}
                  onClick={() => handleCellClick(r, c)}
                  className={`
                    relative flex items-center justify-center aspect-square rounded-md transition-colors cursor-pointer border
                    ${cell === 'tree' ? 'bg-secondary/40 border-secondary cursor-default' : 'bg-background hover:bg-muted border-border'}
                    ${isTouching ? 'ring-2 ring-destructive ring-inset animate-pulse bg-destructive/10' : ''}
                    ${isInvalidWolf ? 'ring-2 ring-purple-500 ring-inset animate-pulse bg-purple-500/10' : ''}
                  `}
                >
                  <AnimatePresence mode="popLayout">
                    {cell === 'tree' && (
                      <motion.div
                        key="tree"
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="text-green-600 dark:text-green-500"
                      >
                        <TreePine className="w-5 h-5 md:w-6 md:h-6" />
                      </motion.div>
                    )}
                    {cell === 'tent' && (
                      <motion.div
                        key="tent"
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        exit={{ scale: 0 }}
                        className="text-orange-500"
                      >
                        <Tent className="w-5 h-5 md:w-6 md:h-6 fill-current" />
                      </motion.div>
                    )}
                    {cell === 'grass' && (
                      <motion.div
                        key="grass"
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        exit={{ scale: 0 }}
                        className="text-muted-foreground/30"
                      >
                        <X className="w-4 h-4" />
                      </motion.div>
                    )}
                    {cell === 'wolf' && (
                      <motion.div
                        key="wolf"
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        exit={{ scale: 0 }}
                        className="text-xl md:text-2xl leading-none"
                      >
                        🐺
                      </motion.div>
                    )}
                    {(cell === 'empty' || !cell) && <div key="empty" className="w-full h-full" />}
                  </AnimatePresence>
                </div>
              )
            })}
          </React.Fragment>
        )
      })}
    </div>
  )
}
