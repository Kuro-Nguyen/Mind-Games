'use client'

import { useEffect, useMemo, useState } from 'react'
import { cn } from '@/lib/utils'
import type { ShikakuGrid, Rectangle } from '@/lib/shikaku'

type ShikakuBoardProps = {
  grid: ShikakuGrid
  rectangles: Rectangle[]
  onRectanglesChange: (rects: Rectangle[]) => void
  disabled?: boolean
}

type CellCoord = { r: number; c: number }

// Soft pastel palette: [bg RGBA, border RGBA]
// Designed to be subtle in both light and dark mode
const PASTEL_PALETTE: [string, string][] = [
  ['rgba(167,243,208,0.42)', 'rgba(52,168,108,0.65)'],   // Soft Mint
  ['rgba(254,215,170,0.42)', 'rgba(234,131,58,0.62)'],   // Soft Peach
  ['rgba(221,214,254,0.42)', 'rgba(139,92,246,0.60)'],   // Lavender
  ['rgba(186,230,253,0.42)', 'rgba(14,165,233,0.62)'],   // Baby Blue
  ['rgba(251,207,232,0.40)', 'rgba(236,72,153,0.58)'],   // Blush Pink
  ['rgba(254,240,138,0.38)', 'rgba(202,162,20,0.62)'],   // Muted Sand
  ['rgba(254,202,202,0.40)', 'rgba(239,68,68,0.55)'],    // Soft Rose
]

export function ShikakuBoard({
  grid,
  rectangles,
  onRectanglesChange,
  disabled,
}: ShikakuBoardProps) {
  const size = grid?.length || 0

  const [dragStart, setDragStart] = useState<CellCoord | null>(null)
  const [dragCurrent, setDragCurrent] = useState<CellCoord | null>(null)

  // Handle global mouse up to stop dragging
  useEffect(() => {
    const handleMouseUp = () => {
      if (dragStart && dragCurrent && grid) {
        const startRow = Math.min(dragStart.r, dragCurrent.r)
        const endRow = Math.max(dragStart.r, dragCurrent.r)
        const startCol = Math.min(dragStart.c, dragCurrent.c)
        const endCol = Math.max(dragStart.c, dragCurrent.c)

        const id = `rect-${Date.now()}`

        const newRect: Rectangle = {
          id,
          startRow,
          endRow,
          startCol,
          endCol,
          clueRow: -1,
          clueCol: -1,
          area: (endRow - startRow + 1) * (endCol - startCol + 1),
        }

        let clueCount = 0
        for (let r = startRow; r <= endRow; r++) {
          for (let c = startCol; c <= endCol; c++) {
            if (grid[r]?.[c] > 0) {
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

        // Remove overlapping rectangles
        const filteredRectangles = (rectangles || []).filter((rect) => {
          return !(
            rect.startRow <= endRow &&
            rect.endRow >= startRow &&
            rect.startCol <= endCol &&
            rect.endCol >= startCol
          )
        })

        onRectanglesChange([...filteredRectangles, newRect])
      }
      setDragStart(null)
      setDragCurrent(null)
    }

    window.addEventListener('mouseup', handleMouseUp)
    window.addEventListener('touchend', handleMouseUp)
    return () => {
      window.removeEventListener('mouseup', handleMouseUp)
      window.removeEventListener('touchend', handleMouseUp)
    }
  }, [dragStart, dragCurrent, grid, rectangles, onRectanglesChange])

  const handlePointerDown = (r: number, c: number) => {
    if (disabled) return
    const rects = rectangles || []
    const clickedRectIndex = rects.findIndex(
      (rect) => r >= rect.startRow && r <= rect.endRow && c >= rect.startCol && c <= rect.endCol
    )

    if (clickedRectIndex !== -1) {
      const next = [...rects]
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

  const handleTouchMove = (e: React.TouchEvent) => {
    if (disabled || !dragStart) return
    const touch = e.touches[0]
    const element = document.elementFromPoint(touch.clientX, touch.clientY)
    if (element && element.hasAttribute('data-row')) {
      const r = parseInt(element.getAttribute('data-row')!, 10)
      const c = parseInt(element.getAttribute('data-col')!, 10)
      if (dragCurrent?.r !== r || dragCurrent?.c !== c) {
        handlePointerEnter(r, c)
      }
    }
  }

  const cellOwnership = useMemo(() => {
    if (!grid || !rectangles) return []
    // Store both the rect and its stable index for color assignment
    const ownership: Array<Array<{ rect: Rectangle; idx: number } | null>> = Array.from(
      { length: size },
      () => Array(size).fill(null)
    )
    rectangles.forEach((rect, idx) => {
      for (let r = rect.startRow; r <= rect.endRow; r++) {
        for (let c = rect.startCol; c <= rect.endCol; c++) {
          if (r < size && c < size) ownership[r][c] = { rect, idx }
        }
      }
    })
    return ownership
  }, [rectangles, size, grid])

  if (!grid) return null

  return (
    <div className="max-w-full">
      <div
        className="mx-auto grid aspect-square max-w-full rounded-lg border border-border bg-card select-none touch-none"
        style={{
          width: size * (size > 15 ? 32 : 48),
          gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))`,
          gridTemplateRows: `repeat(${size}, minmax(0, 1fr))`,
        }}
        onTouchMove={handleTouchMove}
      >
      {grid.map((rowCells, row) =>
        rowCells.map((clue, col) => {
          const key = `${row}-${col}`
          const ownerInfo = cellOwnership[row]?.[col]
          const ownerRect = ownerInfo?.rect ?? null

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

          const isTopEdge = ownerRect?.startRow === row
          const isBottomEdge = ownerRect?.endRow === row
          const isLeftEdge = ownerRect?.startCol === col
          const isRightEdge = ownerRect?.endCol === col

          // Assign pastel color by the rectangle's stable array index
          const colorIdx = ownerInfo ? ownerInfo.idx % PASTEL_PALETTE.length : 0
          const [pastelBg, pastelBorder] = PASTEL_PALETTE[colorIdx]

          return (
            <div
              key={key}
              data-row={row}
              data-col={col}
              onPointerDown={() => handlePointerDown(row, col)}
              onPointerEnter={() => handlePointerEnter(row, col)}
              className={cn(
                'relative flex min-h-0 items-center justify-center font-bold leading-none tabular-nums transition-colors duration-100',
                size > 15 ? 'min-w-0 text-[10px] sm:text-sm' : 'min-w-0 text-sm sm:text-lg',
                'border-r border-b border-border/40',
                col === size - 1 && 'border-r-0',
                row === size - 1 && 'border-b-0',
                isDragHover && 'bg-primary/20 ring-1 ring-inset ring-primary',
              )}
              style={ownerInfo && !isDragHover ? { backgroundColor: pastelBg } : undefined}
            >
              {clue > 0 ? (
                <span
                  className={cn(
                    'pointer-events-none z-10 relative',
                    ownerRect && ownerRect.area !== clue
                      ? 'text-rose-600 dark:text-rose-400'
                      : 'text-foreground font-black',
                  )}
                >
                  {clue}
                </span>
              ) : null}

              {/* Pastel rectangle border — color matches the fill */}
              {ownerRect && !isDragHover && (
                <div
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    borderColor: pastelBorder,
                    borderTopWidth: isTopEdge ? '2.5px' : '0',
                    borderBottomWidth: isBottomEdge ? '2.5px' : '0',
                    borderLeftWidth: isLeftEdge ? '2.5px' : '0',
                    borderRightWidth: isRightEdge ? '2.5px' : '0',
                    borderStyle: 'solid',
                  }}
                />
              )}
            </div>
          )
        }),
      )}
      </div>
    </div>
  )
}
