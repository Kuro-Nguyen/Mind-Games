'use client'

import { useEffect } from 'react'

interface MidAutumnBoardProps {
  grid: string[]
  onMove: (direction: string) => void
}

export function MidAutumnBoard({ grid, onMove }: MidAutumnBoardProps) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Prevent default scrolling for arrow keys
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
        e.preventDefault()
      }

      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          onMove('up')
          break
        case 'ArrowDown':
        case 's':
        case 'S':
          onMove('down')
          break
        case 'ArrowLeft':
        case 'a':
        case 'A':
          onMove('left')
          break
        case 'ArrowRight':
        case 'd':
        case 'D':
          onMove('right')
          break
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onMove])

  if (!grid || grid.length === 0) return null

  const cols = grid[0].length

  return (
    <div className="flex flex-col items-center justify-center p-4">
      <div 
        className="grid gap-0.5 bg-amber-950/20 p-2 rounded-xl shadow-lg border border-amber-900/30"
        style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
      >
        {grid.map((row, y) => (
          row.split('').map((cell, x) => {
            let cellContent = null

            switch (cell) {
              case '#':
                cellContent = <div className="w-10 h-10 bg-amber-900 rounded-sm shadow-inner" />
                break
              case ' ':
                cellContent = <div className="w-10 h-10 bg-orange-50/30" />
                break
              case '.':
                cellContent = (
                  <div className="w-10 h-10 flex items-center justify-center bg-orange-50/30">
                    <div className="w-6 h-6 rounded-full border-2 border-dashed border-amber-500 bg-amber-100/50" />
                  </div>
                )
                break
              case '$':
                cellContent = (
                  <div className="w-10 h-10 flex items-center justify-center bg-orange-50/30 text-2xl drop-shadow-md">
                    🥮
                  </div>
                )
                break
              case '@':
                cellContent = (
                  <div className="w-10 h-10 flex items-center justify-center bg-orange-50/30 text-2xl z-10 drop-shadow-md relative -top-1">
                    🐇
                  </div>
                )
                break
              case '*':
                cellContent = (
                  <div className="w-10 h-10 flex items-center justify-center bg-orange-50/30 text-2xl drop-shadow-[0_0_10px_rgba(245,158,11,0.8)]">
                    🥮
                  </div>
                )
                break
              case '+':
                cellContent = (
                  <div className="w-10 h-10 flex items-center justify-center bg-orange-50/30 text-2xl z-10 relative -top-1">
                    🐇
                  </div>
                )
                break
              default:
                cellContent = <div className="w-10 h-10 bg-orange-50/30" />
                break
            }

            return (
              <div key={`${y}-${x}`} className="flex items-center justify-center select-none">
                {cellContent}
              </div>
            )
          })
        ))}
      </div>
    </div>
  )
}
