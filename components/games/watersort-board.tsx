'use client'

import { useState } from 'react'
import { useLanguage } from '@/components/language-provider'
import { cn } from '@/lib/utils'
import { restoreTubes, canPour, pour, checkWaterSortWin, type WaterSortState } from '@/lib/watersort'

// ── Inline SVG: Undo (replaces Lucide Undo2) ─────────────────────────────────
function IconUndo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path d="M3 7h10a5 5 0 0 1 0 10H8" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M3 7l4-4M3 7l4 4" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

interface WaterSortBoardProps {
  state: WaterSortState
  onStateChange: (state: WaterSortState) => void
  onWin: () => void
  disabled?: boolean
}

export function WaterSortBoard({ state, onStateChange, onWin, disabled = false }: WaterSortBoardProps) {
  const [selectedTube, setSelectedTube] = useState<number | null>(null)
  const { t } = useLanguage()
  const [history, setHistory] = useState<WaterSortState[]>([])

  if (!state?.tubes) return null

  // Defensive check: Rehydrate any empty arrays stripped by database serialization
  const safeTubes = restoreTubes(state)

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

          const newTubes = [...safeTubes]
          newTubes[selectedTube] = newSource
          newTubes[index] = newDest

          const nextState = { ...state, tubes: newTubes, tubeCount: newTubes.length }

          setHistory((h) => [...h, state])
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
    onStateChange(prev)
    setSelectedTube(null)
  }

  return (
    <div className="flex flex-col items-center gap-5 pt-4" role="application" aria-label="Water Sort puzzle">
      {/* Board */}
      <div
        className={cn(
          "flex flex-wrap justify-center gap-x-3 gap-y-5 sm:gap-5 max-w-2xl",
          disabled && "pointer-events-none opacity-50"
        )}
      >
        {safeTubes.map((tube, i) => {
          const isSelected = selectedTube === i
          return (
            <button
              key={i}
              type="button"
              disabled={disabled}
              aria-pressed={isSelected}
              aria-label={t('game.tube').replace('{n}', i + 1)}
              onClick={() => handleTubeClick(i)}
              className={cn(
                "group relative flex w-11 flex-col justify-end rounded-b-2xl sm:w-14 motion-safe:transition-transform duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 [--layer:clamp(1.5rem,7vw,2.5rem)]",
                isSelected && "-translate-y-3"
              )}
              style={{ height: `calc(${state.capacity} * var(--layer) + 1rem)` }}
            >
              {/* Tube outline — uses foreground/15 instead of black/40 for theme compat */}
              <div
                className={cn(
                  "absolute inset-x-0 bottom-0 rounded-b-2xl border-[3px] border-t-0 bg-foreground/[0.06] transition-colors",
                  isSelected ? "border-primary" : "border-foreground/20 group-hover:border-foreground/40"
                )}
                style={{ height: '100%' }}
              />

              {/* Liquids */}
              <div className="relative z-10 flex w-full flex-col-reverse justify-start overflow-hidden rounded-b-[13px] px-[2px] pb-[2px]">
                {tube.map((color, liquidIdx) => {
                  const isTop = liquidIdx === tube.length - 1
                  return (
                    <div
                      key={liquidIdx}
                      className="w-full transition-colors duration-150"
                      style={{
                        height: 'var(--layer)',
                        backgroundColor: color,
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
          {t('game.undo')}
        </button>
      </div>
    </div>
  )
}
