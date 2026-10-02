'use client'

import { useState } from 'react'
import { cn } from '@/lib/utils'
import { canPour, pour, checkWaterSortWin, type WaterSortState } from '@/lib/watersort'

// ── Inline SVG: Undo (replaces Lucide Undo2) ─────────────────────────────────
function IconUndo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path d="M3 7h10a5 5 0 0 1 0 10H8" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M3 7l4-4M3 7l4 4" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function getTopBlockStartIndex(tube: string[]): number {
  if (!tube || tube.length === 0) return 0;
  const topColor = tube[tube.length - 1];
  let i = tube.length - 1;
  while (i >= 0 && tube[i] === topColor) i--;
  return i + 1;
}

interface WaterSortBoardProps {
  state: WaterSortState
  onStateChange: (state: WaterSortState) => void
  onWin: () => void
  disabled?: boolean
}

export function WaterSortBoard({ state, onStateChange, onWin, disabled = false }: WaterSortBoardProps) {
  const [selectedTube, setSelectedTube] = useState<number | null>(null)
  const [depths, setDepths] = useState<number[]>(() => 
    (state?.tubes || []).map(t => getTopBlockStartIndex(t || []))
  )
  const [history, setHistory] = useState<{state: WaterSortState, depths: number[]}[]>([])

  if (!state?.tubes) return null

  // Defensive check: Rehydrate any empty arrays stripped by database serialization
  const safeTubes = Array.from(state.tubes || [], tube => tube || [])

  const handleTubeClick = (index: number) => {
    if (disabled) return

    if (selectedTube === null) {
      if (safeTubes[index].length > 0) {
        setSelectedTube(index)
      }
    } else {
      if (selectedTube === index) {
        setSelectedTube(null)
      } else {
        const source = safeTubes[selectedTube]
        const dest = safeTubes[index]

        if (canPour(source, dest, state.capacity)) {
          const { newSource, newDest } = pour(source, dest, state.capacity)

          const newDepths = [...depths]
          newDepths[selectedTube] = Math.min(
            newDepths[selectedTube], 
            getTopBlockStartIndex(newSource)
          )

          const newTubes = [...safeTubes]
          newTubes[selectedTube] = newSource
          newTubes[index] = newDest

          const nextState = { ...state, tubes: newTubes }

          setHistory((h) => [...h, { state, depths }])
          setDepths(newDepths)
          onStateChange(nextState)
          setSelectedTube(null)

          if (checkWaterSortWin(newTubes, state.capacity)) {
            onWin()
          }
        } else {
          if (safeTubes[index].length > 0) {
            setSelectedTube(index)
          } else {
            setSelectedTube(null)
          }
        }
      }
    }
  }

  const handleUndo = () => {
    if (history.length === 0 || disabled) return
    const prev = history[history.length - 1]
    setHistory((h) => h.slice(0, -1))
    setDepths(prev.depths)
    onStateChange(prev.state)
    setSelectedTube(null)
  }

  return (
    <div className="flex flex-col items-center gap-8" role="application" aria-label="Water Sort puzzle">
      {/* Board */}
      <div
        className={cn(
          "flex flex-wrap justify-center gap-4 sm:gap-6 max-w-3xl",
          disabled && "pointer-events-none opacity-50"
        )}
      >
        {safeTubes.map((tube, i) => {
          const isSelected = selectedTube === i
          return (
            <button
              key={i}
              onClick={() => handleTubeClick(i)}
              className={cn(
                "group relative flex w-12 flex-col justify-end overflow-visible sm:w-14 transition-transform duration-200",
                isSelected && "-translate-y-4"
              )}
              style={{ height: `${state.capacity * 2.5 + 1}rem` }}
            >
              {/* Tube outline — uses foreground/15 instead of black/40 for theme compat */}
              <div
                className={cn(
                  "absolute inset-x-0 bottom-0 rounded-b-2xl border-[3px] border-t-0 bg-foreground/[0.06] backdrop-blur-md transition-colors",
                  isSelected 
                    ? (state.isSpooky ? "border-purple-500 shadow-[0_0_15px_rgba(168,85,247,0.5)]" : "border-primary")
                    : (state.isSpooky ? "border-purple-900/50 hover:border-purple-500/50" : "border-border hover:border-foreground/20")
                )}
                style={{ height: '100%' }}
              />

              {/* Liquids */}
              <div className="relative z-10 flex w-full flex-col-reverse justify-start overflow-hidden rounded-b-[13px] px-[2px] pb-[2px]">
                {tube.map((color, liquidIdx) => {
                  const isHidden = state.isSpooky && liquidIdx < depths[i]
                  const displayColor = isHidden ? '#737373' : color
                  const isTop = liquidIdx === tube.length - 1
                  return (
                    <div
                      key={liquidIdx}
                      className="w-full transition-all duration-300"
                      style={{
                        height: '2.5rem',
                        backgroundColor: displayColor,
                        boxShadow: 'inset 0 0 12px rgba(0,0,0,0.3), inset 0 2px 4px rgba(255,255,255,0.3)',
                        borderRadius: isTop ? '4px 4px 0 0' : '0'
                      }}
                    />
                  )
                })}
              </div>
            </button>
          )
        })}
      </div>

      {/* Controls */}
      <div className="flex justify-center w-full max-w-xs">
        <button
          type="button"
          onClick={handleUndo}
          disabled={history.length === 0 || disabled}
          className={cn(
            'flex flex-1 items-center justify-center gap-2 rounded-lg border border-border bg-card/30 py-3 text-sm font-medium text-muted-foreground transition-all',
            'hover:border-border hover:bg-secondary hover:text-foreground',
            'disabled:cursor-not-allowed disabled:opacity-40',
          )}
        >
          <IconUndo className="h-4 w-4" />
          Undo
        </button>
      </div>
    </div>
  )
}
