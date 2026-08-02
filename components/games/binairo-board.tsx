'use client'

import { useCallback, useState, useEffect } from 'react'
import { cn } from '@/lib/utils'
import type { BinairoState } from '@/lib/binairo'
import { getBinairoConflicts } from '@/lib/binairo'

interface BinairoBoardProps {
  state: BinairoState
  onStateChange: (state: BinairoState) => void
  disabled?: boolean
}

export function BinairoBoard({ state, onStateChange, disabled = false }: BinairoBoardProps) {
  const [conflicts, setConflicts] = useState<Set<string>>(new Set())

  useEffect(() => {
    setConflicts(new Set())
    const timer = setTimeout(() => {
      setConflicts(getBinairoConflicts(state))
    }, 1000)
    return () => clearTimeout(timer)
  }, [state])

  const handleCellClick = useCallback((r: number, c: number) => {
    if (disabled) return
    const cell = state.grid[r][c]
    if (cell.isInitial) return
    
    let nextValue: 0 | 1 | null = null
    if (cell.value === null) nextValue = 0
    else if (cell.value === 0) nextValue = 1
    else if (cell.value === 1) nextValue = null
    
    const nextGrid = state.grid.map((row, i) =>
      row.map((cl, j) => {
        if (i === r && j === c) {
          return { ...cl, value: nextValue }
        }
        return cl
      })
    )
    onStateChange({ ...state, grid: nextGrid })
  }, [disabled, state, onStateChange])

  return (
    <div className="flex flex-col items-center gap-6" role="application" aria-label="Binairo puzzle">
      <div 
        className={cn(
          "grid select-none overflow-hidden rounded-xl border-2 border-border bg-card",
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
            
            const hClue = c < state.width - 1 && state.hClues?.[r]?.[c] ? state.hClues[r][c] : null
            const vClue = r < state.height - 1 && state.vClues?.[r]?.[c] ? state.vClues[r][c] : null
            
            return (
              <div
                key={`${r}-${c}`}
                onClick={() => handleCellClick(r, c)}
                className={cn(
                  "relative flex aspect-square items-center justify-center border border-border/50 transition-colors",
                  cell.isInitial ? "bg-black/20" : "cursor-pointer hover:bg-secondary",
                  isConflicted && "bg-neon-rose/20 ring-inset ring-1 ring-neon-rose"
                )}
              >
                {cell.value === 0 && (
                  <div className={cn(
                    "flex h-[60%] w-[60%] items-center justify-center rounded-full",
                    cell.isInitial ? "bg-neon-cyan shadow-[0_0_10px_rgba(34,211,238,0.5)]" : "bg-neon-cyan/80",
                    isConflicted && "bg-neon-rose shadow-[0_0_10px_rgba(244,63,94,0.5)]"
                  )}>
                    <div className="h-1/2 w-1/2 rounded-full bg-background/80" />
                  </div>
                )}
                {cell.value === 1 && (
                  <div className={cn(
                    "flex h-[60%] w-[60%] items-center justify-center rounded-md",
                    cell.isInitial ? "bg-neon-emerald shadow-[0_0_10px_rgba(52,211,153,0.5)]" : "bg-neon-emerald/80",
                    isConflicted && "bg-neon-rose shadow-[0_0_10px_rgba(244,63,94,0.5)]"
                  )}>
                    <div className="h-1/2 w-1/2 rounded-sm bg-background/80" />
                  </div>
                )}
                
                {hClue && (
                  <div className="absolute -right-[13px] top-1/2 z-10 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full border-2 border-border bg-card text-sm font-bold text-muted-foreground shadow-sm">
                    {hClue === 'same' ? '=' : '×'}
                  </div>
                )}
                
                {vClue && (
                  <div className="absolute -bottom-[13px] left-1/2 z-10 flex h-6 w-6 -translate-x-1/2 items-center justify-center rounded-full border-2 border-border bg-card text-sm font-bold text-muted-foreground shadow-sm">
                    {vClue === 'same' ? '=' : '×'}
                  </div>
                )}
              </div>
            )
          })
        ))}
      </div>
    </div>
  )
}
