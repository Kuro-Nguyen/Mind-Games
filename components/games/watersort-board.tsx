'use client'

import { useState } from 'react'
import { cn } from '@/lib/utils'
import { canPour, pour, checkWaterSortWin, type WaterSortState } from '@/lib/watersort'
import { Undo2 } from 'lucide-react'

interface WaterSortBoardProps {
  state: WaterSortState
  onStateChange: (state: WaterSortState) => void
  onWin: () => void
  disabled?: boolean
}

export function WaterSortBoard({ state, onStateChange, onWin, disabled = false }: WaterSortBoardProps) {
  const [selectedTube, setSelectedTube] = useState<number | null>(null)
  const [history, setHistory] = useState<WaterSortState[]>([])

  const handleTubeClick = (index: number) => {
    if (disabled) return

    if (selectedTube === null) {
      // Select if not empty
      if (state.tubes[index].length > 0) {
        setSelectedTube(index)
      }
    } else {
      if (selectedTube === index) {
        // Deselect
        setSelectedTube(null)
      } else {
        // Try to pour
        const source = state.tubes[selectedTube]
        const dest = state.tubes[index]

        if (canPour(source, dest, state.capacity)) {
          const { newSource, newDest } = pour(source, dest, state.capacity)
          
          const newTubes = [...state.tubes]
          newTubes[selectedTube] = newSource
          newTubes[index] = newDest

          const nextState = { ...state, tubes: newTubes }
          
          setHistory((h) => [...h, state])
          onStateChange(nextState)
          setSelectedTube(null)

          if (checkWaterSortWin(newTubes, state.capacity)) {
            onWin()
          }
        } else {
          // If cannot pour, switch selection if the new tube isn't empty
          if (state.tubes[index].length > 0) {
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
    <div className="flex flex-col items-center gap-8" role="application" aria-label="Water Sort puzzle">
      {/* Board */}
      <div 
        className={cn(
          "flex flex-wrap justify-center gap-4 sm:gap-6 max-w-3xl",
          disabled && "pointer-events-none opacity-50"
        )}
      >
        {state.tubes.map((tube, i) => {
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
              {/* Tube outline */}
              <div 
                className={cn(
                  "absolute inset-x-0 bottom-0 rounded-b-2xl border-[3px] border-t-0 bg-black/40 backdrop-blur-md transition-colors",
                  isSelected ? "border-neon-amber" : "border-border/60 group-hover:border-border"
                )}
                style={{ height: '100%' }}
              />
              
              {/* Liquids */}
              <div className="relative z-10 flex w-full flex-col-reverse justify-start overflow-hidden rounded-b-[13px] px-[2px] pb-[2px]">
                {tube.map((color, liquidIdx) => (
                  <div
                    key={liquidIdx}
                    className="w-full transition-all duration-300"
                    style={{
                      height: '2.5rem',
                      backgroundColor: color,
                      boxShadow: 'inset 0 0 12px rgba(0,0,0,0.5), inset 0 2px 4px rgba(255,255,255,0.4)',
                      borderRadius: liquidIdx === tube.length - 1 ? '4px 4px 0 0' : '0'
                    }}
                  />
                ))}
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
            'flex flex-1 items-center justify-center gap-2 rounded-xl border border-border bg-card/30 py-3 text-sm font-medium text-muted-foreground transition-all',
            'hover:border-border hover:bg-secondary hover:text-foreground',
            'disabled:cursor-not-allowed disabled:opacity-40',
          )}
        >
          <Undo2 className="h-4 w-4" strokeWidth={1.75} />
          Undo
        </button>
      </div>
    </div>
  )
}
