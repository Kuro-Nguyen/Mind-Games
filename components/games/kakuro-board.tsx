'use client'

import { useCallback, useEffect, useState } from 'react'
import { useLanguage } from '@/components/language-provider'
import { cn } from '@/lib/utils'
import type { KakuroState, KakuroCell } from '@/lib/kakuro'
import { getKakuroConflicts } from '@/lib/kakuro'
import { Undo2, Edit3 } from 'lucide-react'
import { NumPad } from '@/components/solo/num-pad'

interface KakuroBoardProps {
  state: KakuroState
  onUndo?: () => void
  onStateChange: (state: KakuroState) => void
  disabled?: boolean
  notesMode?: boolean
  onToggleNotes?: () => void
}

type Move = { row: number; col: number; prev: number | null }

export function KakuroBoard(props: KakuroBoardProps) {
  const { state } = props
  if (!state?.grid) return null
  return <KakuroBoardContent {...props} />
}

function KakuroBoardContent({ state, onStateChange, onUndo, disabled = false, notesMode = false, onToggleNotes }: KakuroBoardProps) {
  const { t } = useLanguage()
  const [selected, setSelected] = useState<{ row: number; col: number } | null>(null)
  const [history, setHistory] = useState<Move[]>([])
  const [notes, setNotes] = useState<Record<string, number[]>>({})
  
  const conflicts = getKakuroConflicts(state?.grid || [])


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
    onUndo?.()
    onStateChange({ ...state, grid: nextGrid })
  }, [onUndo, history, disabled, state, onStateChange])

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
    <div className="flex flex-col items-center gap-4" role="application" aria-label="Kakuro puzzle">
      <div
        className={cn(
          "grid select-none overflow-hidden rounded-xl border border-border",
          disabled && "pointer-events-none opacity-50"
        )}
        style={{
          gridTemplateColumns: `repeat(${state.width}, minmax(0, 1fr))`,
          maxWidth: '100%',
          width: `min(100vw - 1.5rem, max(24rem, 100svh - 16rem), ${state.width * 4}rem)`
        }}
      >
        {state.grid.map((row, r) => (
          row.map((cell, c) => {
            if (cell.type === 'black') {
              // Only render clue numbers when strictly > 0 (fixes the zero-clue bug)
              const hasDown  = cell.down  !== null && cell.down  > 0
              const hasRight = cell.right !== null && cell.right > 0
              const hasAnyClue = hasDown || hasRight

              return (
                <div
                  key={`${r}-${c}`}
                  className="relative aspect-square overflow-hidden border border-border bg-muted"
                >
                  {/* Classic diagonal divider — SVG adapts to border color in any theme */}
                  {hasAnyClue && (
                    <svg
                      className="absolute inset-0 h-full w-full pointer-events-none text-border"
                      viewBox="0 0 100 100"
                      preserveAspectRatio="none"
                      aria-hidden="true"
                    >
                      <line x1="2" y1="2" x2="98" y2="98" stroke="currentColor" strokeWidth="1.5" />
                    </svg>
                  )}
                  {/* Across (right) clue — top-right quadrant */}
                  {hasRight && (
                    <span className="absolute right-[6%] top-[5%] z-10 text-[9px] font-semibold leading-none text-foreground sm:text-[11px]">
                      {cell.right}
                    </span>
                  )}
                  {/* Down clue — bottom-left quadrant */}
                  {hasDown && (
                    <span className="absolute bottom-[5%] left-[6%] z-10 text-[9px] font-semibold leading-none text-foreground sm:text-[11px]">
                      {cell.down}
                    </span>
                  )}
                </div>
              )
            }

            // ── White / Playable Cell ─────────────────────────────────────
            const isSelected   = selected?.row === r && selected?.col === c
            const isConflicted = conflicts.has(`${r},${c}`)
            const val          = cell.value
            const cellNotes    = notes[`${r}-${c}`] || []

            return (
              <div
                key={`${r}-${c}`}
                onClick={() => setSelected({ row: r, col: c })}
                className={cn(
                  "relative flex aspect-square cursor-pointer items-center justify-center border border-border text-base leading-none font-semibold transition-colors sm:text-2xl",
                  isSelected
                    ? "bg-primary/15 ring-2 ring-inset ring-primary z-10"
                    : isConflicted
                    ? "bg-destructive/15 hover:bg-destructive/20"
                    : "bg-card hover:bg-secondary",
                )}
              >
                {val ? (
                  <span
                    className={cn(
                      "font-bold",
                      isConflicted ? "text-destructive-foreground" : "text-primary",
                    )}
                  >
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

      <div className="flex w-full max-w-lg flex-col gap-2">
        <NumPad compact onInput={handleInput} onErase={() => handleInput(null)} disabled={disabled} />
        <div className="flex gap-2">
          <button
            type="button"
            aria-pressed={notesMode}
            onClick={onToggleNotes}
            disabled={disabled}
            className={cn(
              'flex flex-1 items-center justify-center gap-2 rounded-xl border border-border py-2.5 text-sm font-medium transition-colors',
              notesMode
                ? 'bg-primary/20 text-primary border-primary/50'
                : 'bg-card/30 text-muted-foreground hover:border-border hover:bg-secondary hover:text-foreground',
              'disabled:cursor-not-allowed disabled:opacity-40',
            )}
          >
            <Edit3 className="h-4 w-4" strokeWidth={1.75} />
            {t('game.notes')}
          </button>
          <button
            type="button"
            onClick={handleUndo}
            disabled={history.length === 0 || disabled}
            className={cn(
              'flex flex-1 items-center justify-center gap-2 rounded-xl border border-border bg-card/30 py-2.5 text-sm font-medium text-muted-foreground transition-colors',
              'hover:border-border hover:bg-secondary hover:text-foreground',
              'disabled:cursor-not-allowed disabled:opacity-40',
            )}
          >
            <Undo2 className="h-4 w-4" strokeWidth={1.75} />
            {t('game.undo')}
          </button>
        </div>
      </div>
    </div>
  )
}
