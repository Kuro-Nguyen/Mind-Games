'use client'

import { useCallback, useEffect, useState } from 'react'
import { cn } from '@/lib/utils'
import type { KakuroState, KakuroCell } from '@/lib/kakuro'
import { getKakuroConflicts } from '@/lib/kakuro'
import { Undo2, Edit3 } from 'lucide-react'
import { NumPad } from '@/components/solo/num-pad'

interface KakuroBoardProps {
  state: KakuroState
  onStateChange: (state: KakuroState) => void
  disabled?: boolean
  notesMode?: boolean
  onToggleNotes?: () => void
}

type Move = { row: number; col: number; prev: number | null }

export function KakuroBoard({ state, onStateChange, disabled = false, notesMode = false, onToggleNotes }: KakuroBoardProps) {
  const [selected, setSelected] = useState<{ row: number; col: number } | null>(null)
  const [history, setHistory] = useState<Move[]>([])
  const [notes, setNotes] = useState<Record<string, number[]>>({})
  
  const conflicts = getKakuroConflicts(state.grid)

  const handleInput = useCallback((value: number | null) => {
    if (!selected || disabled) return
    const { row, col } = selected
    const cell = state.grid[row][col]
    if (cell.type !== 'white') return

    if (notesMode && value !== null && (cell.value === null || cell.value === 0)) {
      const key = `${row}-${col}`
      const cellNotes = notes[key] || []
      if (cellNotes.includes(value)) {
        setNotes((prev) => ({ ...prev, [key]: cellNotes.filter((n) => n !== value) }))
      } else {
        setNotes((prev) => ({ ...prev, [key]: [...cellNotes, value].sort() }))
      }
      return
    }

    const prev = cell.value
    if (prev === value) return

    const nextGrid = state.grid.map(r => [...r])
    nextGrid[row][col] = { type: 'white', value }
    
    setHistory(h => [...h, { row, col, prev }])
    onStateChange({ ...state, grid: nextGrid })
  }, [selected, disabled, state, notesMode, notes, onStateChange])

  const handleUndo = useCallback(() => {
    if (history.length === 0 || disabled) return
    const last = history[history.length - 1]
    const nextGrid = state.grid.map(r => [...r])
    nextGrid[last.row][last.col] = { type: 'white', value: last.prev }
    setHistory(h => h.slice(0, -1))
    onStateChange({ ...state, grid: nextGrid })
  }, [history, disabled, state, onStateChange])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!selected || disabled) return
      
      const n = parseInt(e.key)
      if (n >= 1 && n <= 9) {
        handleInput(n)
      } else if (e.key === 'Backspace' || e.key === 'Delete' || e.key === '0') {
        handleInput(null)
      } else if (e.key === 'n' || e.key === 'N') {
        onToggleNotes?.()
      } else if (e.key === 'z' && (e.ctrlKey || e.metaKey)) {
        handleUndo()
      }
      
      const moves: Record<string, [number, number]> = {
        ArrowUp: [-1, 0],
        ArrowDown: [1, 0],
        ArrowLeft: [0, -1],
        ArrowRight: [0, 1],
      }
      if (moves[e.key]) {
        e.preventDefault()
        const [dr, dc] = moves[e.key]
        let nr = selected.row + dr
        let nc = selected.col + dc
        // Find next white cell in direction
        while (nr >= 0 && nr < state.height && nc >= 0 && nc < state.width) {
          if (state.grid[nr][nc].type === 'white') {
            setSelected({ row: nr, col: nc })
            break
          }
          nr += dr
          nc += dc
        }
      }
    }
    
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [selected, disabled, handleInput, handleUndo, onToggleNotes, state])

  return (
    <div className="flex flex-col items-center gap-6" role="application" aria-label="Kakuro puzzle">
      <div 
        className={cn(
          "grid select-none overflow-hidden rounded-xl border-2 border-border bg-card",
          disabled && "pointer-events-none opacity-50"
        )}
        style={{
          gridTemplateColumns: `repeat(${state.width}, minmax(0, 1fr))`,
          width: `min(100vw - 3rem, ${state.width * 4}rem)`
        }}
      >
        {state.grid.map((row, r) => (
          row.map((cell, c) => {
            if (cell.type === 'black') {
              return (
                <div 
                  key={`${r}-${c}`} 
                  className="relative aspect-square border border-border/50 bg-[#111113] overflow-hidden"
                >
                  {(cell.down !== null || cell.right !== null) && (
                    <svg className="absolute inset-0 h-full w-full pointer-events-none" viewBox="0 0 100 100" preserveAspectRatio="none">
                      <line x1="0" y1="0" x2="100" y2="100" stroke="currentColor" className="text-border" strokeWidth="2" />
                    </svg>
                  )}
                  {cell.right !== null && (
                    <span className="absolute right-1 sm:right-2 top-0.5 sm:top-1 text-[11px] sm:text-[13px] font-bold text-foreground/90">
                      {cell.right}
                    </span>
                  )}
                  {cell.down !== null && (
                    <span className="absolute bottom-0.5 sm:bottom-1 left-1 sm:left-2 text-[11px] sm:text-[13px] font-bold text-foreground/90">
                      {cell.down}
                    </span>
                  )}
                </div>
              )
            }

            const isSelected = selected?.row === r && selected?.col === c
            const isConflicted = conflicts.has(`${r},${c}`)
            const val = cell.value
            const cellNotes = notes[`${r}-${c}`] || []

            return (
              <div
                key={`${r}-${c}`}
                onClick={() => setSelected({ row: r, col: c })}
                className={cn(
                  "relative flex aspect-square cursor-pointer items-center justify-center border border-border/50 text-xl font-medium transition-colors sm:text-2xl",
                  isSelected ? "bg-neon-cyan/20 ring-inset ring-2 ring-neon-cyan z-10" : "bg-card hover:bg-secondary",
                  isConflicted && !isSelected && "bg-neon-rose/20 text-neon-rose"
                )}
              >
                {val ? (
                  <span className={cn(isConflicted && "text-neon-rose font-bold drop-shadow-[0_0_8px_rgba(244,63,94,0.6)]")}>
                    {val}
                  </span>
                ) : (
                  cellNotes.length > 0 && (
                    <div className="grid h-full w-full grid-cols-3 grid-rows-3 p-0.5">
                      {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
                        <div key={n} className="flex items-center justify-center text-[8px] font-medium text-muted-foreground sm:text-[10px]">
                          {cellNotes.includes(n) ? n : ''}
                        </div>
                      ))}
                    </div>
                  )
                )}
              </div>
            )
          })
        ))}
      </div>

      <div className="flex w-full max-w-[324px] flex-col gap-4">
        <NumPad onInput={handleInput} onErase={() => handleInput(null)} disabled={disabled} />
        <div className="flex gap-2">
          <button
            type="button"
            onClick={onToggleNotes}
            disabled={disabled}
            className={cn(
              'flex flex-1 items-center justify-center gap-2 rounded-xl border border-border py-2.5 text-sm font-medium transition-all',
              notesMode
                ? 'bg-neon-cyan/20 text-neon-cyan border-neon-cyan/50 shadow-[0_0_15px_-3px_var(--neon-cyan)]'
                : 'bg-card/30 text-muted-foreground hover:border-border hover:bg-secondary hover:text-foreground',
              'disabled:cursor-not-allowed disabled:opacity-40',
            )}
          >
            <Edit3 className="h-4 w-4" strokeWidth={1.75} />
            Notes
          </button>
          <button
            type="button"
            onClick={handleUndo}
            disabled={history.length === 0 || disabled}
            className={cn(
              'flex flex-1 items-center justify-center gap-2 rounded-xl border border-border bg-card/30 py-2.5 text-sm font-medium text-muted-foreground transition-all',
              'hover:border-border hover:bg-secondary hover:text-foreground',
              'disabled:cursor-not-allowed disabled:opacity-40',
            )}
          >
            <Undo2 className="h-4 w-4" strokeWidth={1.75} />
            Undo
          </button>
        </div>
      </div>
    </div>
  )
}
