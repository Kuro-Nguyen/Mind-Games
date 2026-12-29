'use client'

import { useCallback, useMemo, useState, useEffect } from 'react'
import { cn } from '@/lib/utils'
import type { BridgesState } from '@/lib/bridges'
import { areDirectNeighbors, findConnection, getBridgesConflicts, doBridgesIntersect } from '@/lib/bridges'
import { useUserSettings } from '@/hooks/useUserSettings'

type BridgesBoardProps = {
  state: BridgesState
  onStateChange: (state: BridgesState) => void
  disabled?: boolean
}

export function BridgesBoard(props: BridgesBoardProps) {
  const { state } = props
  if (!state?.islands || !state?.connections) return null
  return <BridgesBoardContent {...props} />
}

function BridgesBoardContent({ state, onStateChange, disabled }: BridgesBoardProps) {
  const { islands, connections, gridWidth, gridHeight } = state
  const [selectedIsland, setSelectedIsland] = useState<number | null>(null)
  const conflicts = useMemo(() => getBridgesConflicts(state), [state])
  const { settings } = useUserSettings()
  const [dragStart, setDragStart] = useState<number | null>(null)

  useEffect(() => {
    const handleMouseUp = () => setDragStart(null)
    window.addEventListener('mouseup', handleMouseUp)
    window.addEventListener('touchend', handleMouseUp)
    return () => {
      window.removeEventListener('mouseup', handleMouseUp)
      window.removeEventListener('touchend', handleMouseUp)
    }
  }, [])

  // Cell size calculation
  const baseCellSize = gridWidth > 13 ? 32 : gridWidth > 9 ? 40 : 48
  const svgWidth = gridWidth * baseCellSize
  const svgHeight = gridHeight * baseCellSize

  const toX = (col: number) => col * baseCellSize + baseCellSize / 2
  const toY = (row: number) => row * baseCellSize + baseCellSize / 2
  const islandRadius = baseCellSize * 0.38

  const toggleBridge = useCallback((islandA: number, islandB: number) => {
    if (disabled || islandA === islandB) return false

    if (!areDirectNeighbors(state, islandA, islandB)) {
      return false
    }

    const connIdx = findConnection(state, islandA, islandB)
    const isCreatingBridge = connIdx === -1 || connections[connIdx].count === 0
    
    if (isCreatingBridge) {
      const aIsland = islands[islandA]
      const bIsland = islands[islandB]
      const newBridge = {
        r1: aIsland.row,
        c1: aIsland.col,
        r2: bIsland.row,
        c2: bIsland.col,
      }

      let crosses = false
      for (const conn of connections) {
        if (conn.count > 0) {
          const existingBridge = {
            r1: islands[conn.fromIdx].row,
            c1: islands[conn.fromIdx].col,
            r2: islands[conn.toIdx].row,
            c2: islands[conn.toIdx].col,
          }
          if (doBridgesIntersect(newBridge, existingBridge)) {
            crosses = true
            break
          }
        }
      }

      if (crosses) {
        return false
      }
    }

    if (connIdx !== -1) {
      const newConnections = [...connections]
      const current = newConnections[connIdx].count
      newConnections[connIdx] = {
        ...newConnections[connIdx],
        count: ((current + 1) % 3) as 0 | 1 | 2,
      }
      onStateChange({ ...state, connections: newConnections })
    } else {
      const a = Math.min(islandA, islandB)
      const b = Math.max(islandA, islandB)
      onStateChange({
        ...state,
        connections: [...connections, { fromIdx: a, toIdx: b, count: 1 }],
      })
    }
    return true
  }, [disabled, state, connections, islands, onStateChange])

  const handleIslandClick = useCallback(
    (idx: number) => {
      if (disabled) return

      if (selectedIsland === null) {
        setSelectedIsland(idx)
        return
      }

      if (selectedIsland === idx) {
        setSelectedIsland(null)
        return
      }

      if (!areDirectNeighbors(state, selectedIsland, idx)) {
        setSelectedIsland(idx)
        return
      }

      toggleBridge(selectedIsland, idx)
      setSelectedIsland(null)
    },
    [disabled, selectedIsland, state, toggleBridge],
  )

  const handlePointerEnter = useCallback((idx: number) => {
    if (!settings.bridgesSwipeMode || dragStart === null || disabled) return
    if (dragStart !== idx) {
      const success = toggleBridge(dragStart, idx)
      if (success) {
        setDragStart(idx)
      }
    }
  }, [settings.bridgesSwipeMode, dragStart, disabled, toggleBridge])

  const handleTouchMove = useCallback((e: React.TouchEvent<SVGSVGElement>) => {
    if (!settings.bridgesSwipeMode || dragStart === null || disabled) return
    const touch = e.touches[0]
    const element = document.elementFromPoint(touch.clientX, touch.clientY)
    if (element) {
      const idxStr = element.closest('[data-island-idx]')?.getAttribute('data-island-idx')
      if (idxStr != null) {
        const idx = parseInt(idxStr, 10)
        handlePointerEnter(idx)
      }
    }
  }, [settings.bridgesSwipeMode, dragStart, disabled, handlePointerEnter])

  // Compute degree per island for display
  const degrees = useMemo(() => {
    const d = Array(islands.length).fill(0)
    for (const conn of connections) {
      if (conn.count > 0) {
        d[conn.fromIdx] += conn.count
        d[conn.toIdx] += conn.count
      }
    }
    return d
  }, [islands, connections])

  return (
    <div className="mx-auto w-fit max-w-full rounded-lg border border-border bg-card select-none">
      <svg
        width={svgWidth}
        height={svgHeight}
        viewBox={`0 0 ${svgWidth} ${svgHeight}`}
        className={cn('block max-w-full h-auto', settings.bridgesSwipeMode && 'touch-none')}
        onTouchMove={handleTouchMove}
      >
        {/* Grid dots for reference */}
        {Array.from({ length: gridHeight }, (_, r) =>
          Array.from({ length: gridWidth }, (_, c) => (
            <circle
              key={`dot-${r}-${c}`}
              cx={toX(c)}
              cy={toY(r)}
              r={1.5}
              className="fill-border"
            />
          )),
        )}

        {/* Bridges (connections) */}
        {connections.map((conn, i) => {
          if (conn.count === 0) return null
          const from = islands[conn.fromIdx]
          const to = islands[conn.toIdx]
          const x1 = toX(from.col)
          const y1 = toY(from.row)
          const x2 = toX(to.col)
          const y2 = toY(to.row)

          const isHorizontal = from.row === to.row
          const offset = 3

          if (conn.count === 1) {
            return (
              <line
                key={`bridge-${i}`}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                className="stroke-foreground"
                strokeWidth={2.5}
                strokeLinecap="round"
              />
            )
          }

          // Double bridge
          return (
            <g key={`bridge-${i}`}>
              <line
                x1={x1 + (isHorizontal ? 0 : -offset)}
                y1={y1 + (isHorizontal ? -offset : 0)}
                x2={x2 + (isHorizontal ? 0 : -offset)}
                y2={y2 + (isHorizontal ? -offset : 0)}
                className="stroke-foreground"
                strokeWidth={2}
                strokeLinecap="round"
              />
              <line
                x1={x1 + (isHorizontal ? 0 : offset)}
                y1={y1 + (isHorizontal ? offset : 0)}
                x2={x2 + (isHorizontal ? 0 : offset)}
                y2={y2 + (isHorizontal ? offset : 0)}
                className="stroke-foreground"
                strokeWidth={2}
                strokeLinecap="round"
              />
            </g>
          )
        })}

        {/* Islands */}
        {islands.map((island, idx) => {
          const cx = toX(island.col)
          const cy = toY(island.row)
          const isSelected = selectedIsland === idx
          const isConflict = conflicts.has(idx)
          const isSatisfied = degrees[idx] === island.value

          return (
            <g
              key={`island-${idx}`}
              onClick={() => handleIslandClick(idx)}
              onPointerDown={() => {
                if (settings.bridgesSwipeMode && !disabled) {
                  setDragStart(idx)
                }
              }}
              onPointerEnter={() => handlePointerEnter(idx)}
              data-island-idx={idx}
              className="cursor-pointer"
            >
              <circle cx={cx} cy={cy} r={baseCellSize / 2} fill="transparent" />
              {/* Selection ring */}
              {isSelected && (
                <circle
                  cx={cx}
                  cy={cy}
                  r={islandRadius + 4}
                  fill="none"
                  className="stroke-foreground"
                  strokeWidth={2}
                  strokeDasharray="4 2"
                  opacity={0.5}
                />
              )}

              {/* Island circle */}
              <circle
                cx={cx}
                cy={cy}
                r={islandRadius}
                className={cn(
                  'transition-colors duration-150',
                  isConflict
                    ? 'fill-[var(--pastel-red)] stroke-[var(--pastel-red-fg)]'
                    : isSatisfied
                      ? 'fill-[var(--pastel-green)] stroke-[var(--pastel-green-fg)]'
                      : 'fill-card stroke-foreground',
                )}
                strokeWidth={2}
              />

              {/* Island number */}
              <text
                x={cx}
                y={cy}
                textAnchor="middle"
                dominantBaseline="central"
                className={cn(
                  'font-bold pointer-events-none select-none',
                  'translate-y-[1px]', // Ensure emoji/text centering tweak is simplified
                  isConflict
                    ? 'fill-[var(--pastel-red-fg)]'
                    : isSatisfied
                      ? 'fill-[var(--pastel-green-fg)]'
                      : 'fill-foreground',
                )}
                fontSize={baseCellSize * 0.42}
              >
                {island.value}
              </text>
            </g>
          )
        })}
      </svg>
    </div>
  )
}
