'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { cn } from '@/lib/utils'
import type { ShikakuGrid, Rectangle } from '@/lib/shikaku'

type ShikakuBoardProps = {
  grid: ShikakuGrid
  rectangles: Rectangle[]
  onRectanglesChange: (rects: Rectangle[]) => void
  disabled?: boolean
}

type CellCoord = { r: number; c: number }

export function ShikakuBoard({
  grid,
  rectangles,
  onRectanglesChange,
  disabled,
}: ShikakuBoardProps) {
  const size = grid.length

  const [dragStart, setDragStart] = useState<CellCoord | null>(null)
  const [dragCurrent, setDragCurrent] = useState<CellCoord | null>(null)

  // Handle global mouse up to stop dragging
  useEffect(() => {
    const handleMouseUp = () => {
      if (dragStart && dragCurrent) {
        // Create new rectangle
        const startRow = Math.min(dragStart.r, dragCurrent.r)
        const endRow = Math.max(dragStart.r, dragCurrent.r)
        const startCol = Math.min(dragStart.c, dragCurrent.c)
        const endCol = Math.max(dragStart.c, dragCurrent.c)

        // Generate an ID
        const id = `rect-${Date.now()}`

        const newRect: Rectangle = {
          id,
          startRow,
          endRow,
          startCol,
          endCol,
          // Calculate if it encloses exactly one clue
          clueRow: -1,
          clueCol: -1,
          area: (endRow - startRow + 1) * (endCol - startCol + 1),
        }

        let clueCount = 0
        for (let r = startRow; r <= endRow; r++) {
          for (let c = startCol; c <= endCol; c++) {
            if (grid[r][c] > 0) {
              clueCount++
              newRect.clueRow = r
              newRect.clueCol = c
            }
          }
        }
        
        if (clueCount !== 1) {
          newRect.clueRow = -1
          newRect.clueCol = -1
        }

        // Add rect, maybe remove overlapping
        // A simple interaction model: just add it. The user can click it to delete.
        onRectanglesChange([...rectangles, newRect])
      }
      setDragStart(null)
      setDragCurrent(null)
    }

    window.addEventListener('mouseup', handleMouseUp)
    return () => window.removeEventListener('mouseup', handleMouseUp)
  }, [dragStart, dragCurrent, grid, rectangles, onRectanglesChange])

  const handlePointerDown = (r: number, c: number) => {
    if (disabled) return
    // Check if clicked inside an existing rectangle
    const clickedRectIndex = rectangles.findIndex(
      (rect) => r >= rect.startRow && r <= rect.endRow && c >= rect.startCol && c <= rect.endCol
    )

    if (clickedRectIndex !== -1) {
      // Remove it
      const next = [...rectangles]
      next.splice(clickedRectIndex, 1)
      onRectanglesChange(next)
      return
    }

    setDragStart({ r, c })
    setDragCurrent({ r, c })
  }

  const handlePointerEnter = (r: number, c: number) => {
    if (disabled || !dragStart) return
    setDragCurrent({ r, c })
  }

  // Pre-compute cell ownership
  const cellOwnership = useMemo(() => {
    const ownership = Array.from({ length: size }, () => Array(size).fill(null))
    rectangles.forEach((rect) => {
      for (let r = rect.startRow; r <= rect.endRow; r++) {
        for (let c = rect.startCol; c <= rect.endCol; c++) {
          ownership[r][c] = rect
        }
      }
    })
    return ownership
  }, [rectangles, size])

  return (
    <div
      className="inline-grid overflow-hidden rounded-lg border-2 border-border bg-background shadow-[0_0_60px_-15px_var(--neon-cyan)] select-none touch-none"
      style={{ gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))` }}
    >
      {grid.map((rowCells, row) =>
        rowCells.map((clue, col) => {
          const key = `${row}-${col}`
          const ownerRect = cellOwnership[row][col]

          let isDragHover = false
          if (dragStart && dragCurrent) {
            const minR = Math.min(dragStart.r, dragCurrent.r)
            const maxR = Math.max(dragStart.r, dragCurrent.r)
            const minC = Math.min(dragStart.c, dragCurrent.c)
            const maxC = Math.max(dragStart.c, dragCurrent.c)
            if (row >= minR && row <= maxR && col >= minC && col <= maxC) {
              isDragHover = true
            }
          }

          // Determine border styling for ownerRect
          const isTopEdge = ownerRect?.startRow === row
          const isBottomEdge = ownerRect?.endRow === row
          const isLeftEdge = ownerRect?.startCol === col
          const isRightEdge = ownerRect?.endCol === col

          return (
            <div
              key={key}
              onPointerDown={() => handlePointerDown(row, col)}
              onPointerEnter={() => handlePointerEnter(row, col)}
              className={cn(
                'relative flex aspect-square items-center justify-center font-bold tabular-nums transition-colors duration-100',
                size > 15 ? 'h-6 w-6 sm:h-8 sm:w-8 text-xs sm:text-sm' : 'h-8 w-8 sm:h-12 sm:w-12 text-lg',
                'border-r border-b border-border/40',
                col === size - 1 && 'border-r-0',
                row === size - 1 && 'border-b-0',
                isDragHover && 'bg-neon-cyan/20 ring-1 ring-inset ring-neon-cyan',
                ownerRect && !isDragHover && 'bg-neon-cyan/10',
              )}
            >
              {clue > 0 ? (
                <span className={cn('z-10', ownerRect && ownerRect.area !== clue ? 'text-neon-rose' : 'text-neon-cyan')}>
                  {clue}
                </span>
              ) : null}

              {/* Rectangle borders */}
              {ownerRect && !isDragHover && (
                <div
                  className={cn(
                    'absolute inset-0 pointer-events-none border-neon-cyan',
                    isTopEdge && 'border-t-2',
                    isBottomEdge && 'border-b-2',
                    isLeftEdge && 'border-l-2',
                    isRightEdge && 'border-r-2',
                  )}
                />
              )}
            </div>
          )
        }),
      )}
    </div>
  )
}
