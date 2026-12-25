'use client'

import { useState, useCallback, useRef, useMemo, useEffect } from 'react'
import { RotateCcw, Undo2 } from 'lucide-react'
import type { MazeLevel, TriangleCell } from '@/lib/triangle-maze-engine'
import { validatePath } from '@/lib/triangle-maze-engine'
import { useLanguage } from '@/components/language-provider'

// ── Constants ─────────────────────────────────────────────────────────────────

// Padding around the whole SVG so nothing clips
const SVG_PADDING = 10

// ── Helpers ───────────────────────────────────────────────────────────────────

/** Convert a MazeLevel's vertex map into an SVG viewBox string with padding. */
function computeViewBox(
  vertices: Map<string, [number, number]>,
  padding: number,
): { viewBox: string; width: number; height: number } {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity
  for (const [x, y] of vertices.values()) {
    if (x < minX) minX = x
    if (y < minY) minY = y
    if (x > maxX) maxX = x
    if (y > maxY) maxY = y
  }
  const vbX = minX - padding
  const vbY = minY - padding
  const vbW = (maxX - minX) + padding * 2
  const vbH = (maxY - minY) + padding * 2
  return {
    viewBox: `${vbX} ${vbY} ${vbW} ${vbH}`,
    width:  vbW,
    height: vbH,
  }
}

// ── Types ─────────────────────────────────────────────────────────────────────

interface TriangleMazeBoardProps {
  levelData: MazeLevel
  disabled?: boolean
  /** Called after validation passes and the 500 ms celebration delay elapses. */
  onLevelComplete?: () => void
}

// ── Main Component ────────────────────────────────────────────────────────────

export function TriangleMazeBoard({ levelData, disabled, onLevelComplete }: TriangleMazeBoardProps) {
  const { t } = useLanguage()
  const [drawnPath, setDrawnPath]       = useState<string[]>([])
  const [isDrawing, setIsDrawing]       = useState(false)
  const [isSolved, setIsSolved]         = useState(false)
  const [isWrong, setIsWrong]           = useState(false)
  // Ref that holds the pending 500 ms win-delay timer so we can cancel it on reset.
  const winTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const errorTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  useEffect(() => () => {
    if (winTimerRef.current) clearTimeout(winTimerRef.current)
    if (errorTimerRef.current) clearTimeout(errorTimerRef.current)
  }, [])

  const { cells, vertices, startCellId, endCellId } = levelData

  const cellMap = useMemo(() => {
    const map = new Map<string, TriangleCell>()
    for (const cell of cells) {
      map.set(cell.id, cell)
    }
    return map
  }, [cells])

  // ── Pre-computed geometry ─────────────────────────────────────────────────

  const { viewBox } = useMemo(
    () => computeViewBox(vertices, SVG_PADDING),
    [vertices],
  )

  /** Map from edge-id → set of cell ids that own it (for highlighting/boundaries). */
  const edgeCellMap = useMemo(() => {
    const m = new Map<string, string[]>()
    for (const cell of cells) {
      for (const eid of cell.edges) {
        if (!m.has(eid)) m.set(eid, [])
        m.get(eid)!.push(cell.id)
      }
    }
    return m
  }, [cells])

  /** Edges that belong to exactly one cell (the outer perimeter). */
  const boundaryEdges = useMemo(() => {
    const perimeter = []
    for (const [eid, cIds] of edgeCellMap) {
      if (cIds.length === 1) {
        perimeter.push(eid)
      }
    }
    return perimeter
  }, [edgeCellMap])

  // ── Path drawing logic ────────────────────────────────────────────────────

  const startDrawing = useCallback((cellId: string) => {
    if (disabled || isSolved) return
    // Path must begin at startCellId
    if (drawnPath.length === 0 && cellId !== startCellId) return
    // Or resume from last drawn cell
    if (drawnPath.length > 0 && cellId !== drawnPath[drawnPath.length - 1]) return

    setIsDrawing(true)
    if (drawnPath.length === 0) {
      setDrawnPath([cellId])
    }
  }, [disabled, isSolved, drawnPath, startCellId])

  const extendPath = useCallback((cellId: string) => {
    if (!isDrawing || disabled || isSolved) return

    setDrawnPath(prev => {
      if (prev.length === 0) return prev

      const existingIdx = prev.indexOf(cellId)
      // If we touch a cell already on the path → slice back to it (undo)
      if (existingIdx !== -1) {
        return prev.slice(0, existingIdx + 1)
      }

      // Check if candidate cell is a valid neighbor of the last cell in path
      const lastCellId = prev[prev.length - 1]
      const lastCell = cellMap.get(lastCellId)
      if (!lastCell || !lastCell.neighborCellIds.includes(cellId)) return prev
      
      // Obstacle check: cannot enter cells with clue numbers
      const candidateCell = cellMap.get(cellId)
      if (!candidateCell || candidateCell.clueNumber !== null) return prev

      return [...prev, cellId]
    })
  }, [isDrawing, disabled, isSolved, cellMap])

  // ── Core validation effect ─────────────────────────────────────────────────

  useEffect(() => {
    if (isSolved) return                          
    if (drawnPath.length < 2) return              
    if (drawnPath[drawnPath.length - 1] !== endCellId) return  

    const isValid = validatePath(drawnPath, levelData)

    if (isValid) {
      setIsDrawing(false)
      setIsSolved(true)
      winTimerRef.current = setTimeout(() => {
        onLevelComplete?.()
      }, 500)
    } else {
      setIsDrawing(false)
      setIsWrong(true)
      if (errorTimerRef.current) clearTimeout(errorTimerRef.current)
      errorTimerRef.current = setTimeout(() => setIsWrong(false), 1400)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [drawnPath, endCellId, isSolved, levelData])

  const resetPath = useCallback(() => {
    if (winTimerRef.current !== null) {
      clearTimeout(winTimerRef.current)
      winTimerRef.current = null
    }
    setDrawnPath([])
    setIsDrawing(false)
    setIsSolved(false)
    setIsWrong(false)
  }, [])

  const stopDrawing = useCallback(() => {
    setIsDrawing(false)
  }, [])

  // ── Render helpers ────────────────────────────────────────────────────────

  /** Polygon points string for a triangle cell. */
  function cellPoints(cell: TriangleCell): string {
    const vIds = cell.isUpward
      ? [`v-${cell.row}-${cell.col + 1}`, `v-${cell.row + 1}-${cell.col}`, `v-${cell.row + 1}-${cell.col + 2}`]
      : [`v-${cell.row}-${cell.col}`,     `v-${cell.row}-${cell.col + 2}`, `v-${cell.row + 1}-${cell.col + 1}`]

    return vIds
      .map(id => {
        const pos = vertices.get(id)
        return pos ? `${pos[0]},${pos[1]}` : ''
      })
      .filter(Boolean)
      .join(' ')
  }

  /** Polyline points string connecting the cell centers. */
  const pathPoints = drawnPath
    .map(id => {
      const cell = cellMap.get(id)
      return cell ? `${cell.cx},${cell.cy}` : ''
    })
    .filter(Boolean)
    .join(' ')

  const pathColor = isSolved ? '#128058' : isWrong ? '#c43632' : '#a04a13'
  const visited = new Set(drawnPath)
  const clues = cells.filter(c => c.clueNumber !== null)
  const counts = new Map(clues.map(c => [c.id, c.neighborCellIds.filter(n => visited.has(n)).length]))
  const matched = clues.filter(c => c.clueNumber === counts.get(c.id)).length

  return (
    <div className="game-surface hive-surface">
      <div className="event-stats">
        <span><i className="bee-start" />{t('events.bee.event.start')}</span>
        <span><i className="bee-end" />{t('events.bee.event.end')}</span>
        <span>{t('events.ui.clues')} <b>{matched} / {clues.length}</b></span>
      </div>
      <svg
        viewBox={viewBox}
        className="hive-grid"
        style={{ touchAction: 'none' }}
        onPointerMove={(e) => {
          if (!isDrawing) return
          if (e.pointerType === 'mouse' && e.buttons === 0) return
          
          const target = document.elementFromPoint(e.clientX, e.clientY)
          const cellId = target?.getAttribute('data-cell-id')
          if (cellId) extendPath(cellId)
        }}
        onPointerLeave={() => stopDrawing()}
        onPointerUp={() => stopDrawing()}
        onPointerCancel={() => stopDrawing()}
      >

        {/* ── Layer 1: Triangle cell fills ─────────────────────────────── */}
        <g className="cells">
          {cells.map(cell => {
            const pts = cellPoints(cell)
            if (!pts) return null
            const isPath = visited.has(cell.id)
            const clue = cell.clueNumber
            const count = counts.get(cell.id) ?? 0
            const fill = clue === null ? (isPath ? '#ffd575' : '#fff8e1')
              : count > clue ? '#ffb29f' : count === clue ? '#a4dfb9' : '#ffdf98'
            return (
              <polygon
                key={cell.id}
                data-cell-id={cell.id}
                points={pts}
                fill={fill}
                stroke="#c2934b"
                strokeWidth="1.35"
                strokeLinejoin="round"
                pointerEvents="auto"
                onPointerDown={(e) => {
                  if (!e.isPrimary || e.button !== 0 || disabled || isSolved) return
                  setIsWrong(false)
                  if (!isDrawing && drawnPath.length > 0 && !drawnPath.includes(cell.id)) {
                     const lastCellId = drawnPath[drawnPath.length - 1]
                     const lastCell = cellMap.get(lastCellId)
                     if (lastCell && lastCell.neighborCellIds.includes(cell.id)) {
                        if (cell.clueNumber !== null) return
                        setIsDrawing(true)
                        setDrawnPath(prev => [...prev, cell.id])
                        return
                     }
                  }

                  if (drawnPath.includes(cell.id)) {
                    setIsDrawing(true)
                    setDrawnPath(prev => {
                      const idx = prev.indexOf(cell.id)
                      return idx !== -1 ? prev.slice(0, idx + 1) : prev
                    })
                  } else {
                    startDrawing(cell.id)
                  }
                }}
                onPointerEnter={(e) => {
                  if (e.pointerType === 'mouse' && e.buttons > 0) extendPath(cell.id)
                }}
                onPointerUp={stopDrawing}
                style={{ cursor: cell.clueNumber !== null || disabled || isSolved ? 'default' : 'pointer' }}
              />
            )
          })}
        </g>

        {/* ── Layer 1.5: Thick outer boundary ────────────────────────────── */}
        <g className="boundary-edges" pointerEvents="none">
          {boundaryEdges.map(eid => {
            const [va, vb] = eid.split('|')
            const posA = vertices.get(va)
            const posB = vertices.get(vb)
            if (!posA || !posB) return null
            return (
              <line
                key={`bound-${eid}`}
                x1={posA[0]} y1={posA[1]}
                x2={posB[0]} y2={posB[1]}
                stroke="#976125"
                strokeWidth="3.6"
                strokeLinecap="round"
              />
            )
          })}
        </g>

        {/* ── Layer 2: Clue numbers ─────────────────────────────────────── */}
        <g className="clues" pointerEvents="none">
          {cells.map(cell => {
            if (cell.clueNumber === null) return null
            return (
              <text
                key={`clue-${cell.id}`}
                x={cell.cx}
                y={cell.cy + 2} // baseline adjustment
                textAnchor="middle"
                dominantBaseline="central"
                fontSize="22"
                fontWeight="800"
                fontFamily="'Inter', system-ui, sans-serif"
                fill="#482905"
                letterSpacing="0"
              >
                {cell.clueNumber}
              </text>
            )
          })}
        </g>

        {/* ── Layer 3: Drawn path ───────────────────────────────────────── */}
        {drawnPath.length > 0 && (
          <g className="drawn-path" pointerEvents="none">
            {drawnPath.length >= 2 && (
              <>
                <polyline
                  points={pathPoints}
                  fill="none"
                  stroke="#fff2c5"
                  strokeWidth="14"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <polyline
                  points={pathPoints}
                  fill="none"
                  stroke={pathColor}
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </>
            )}
            
            {/* Draw dots at centers of visited cells */}
            {drawnPath.map(id => {
              const cell = cellMap.get(id)
              if (!cell) return null
              return (
                <circle
                  key={`path-dot-${id}`}
                  cx={cell.cx}
                  cy={cell.cy}
                  r="5"
                  fill={pathColor}
                />
              )
            })}
          </g>
        )}

        {/* ── Layer 4: Start / End Nodes ────────────────────────────────── */}
        <g className="start-end-nodes" pointerEvents="none">
          {[startCellId, endCellId].map((id, i) => {
            const cell = cellMap.get(id)
            if (!cell) return null
            const color = i ? '#c53b35' : '#12805f'
            return (
              <g key={id}>
                <circle cx={cell.cx} cy={cell.cy} r="12" fill="#fff" stroke={color} strokeWidth="2" />
                <circle cx={cell.cx} cy={cell.cy} r="8.5" fill={color} />
              </g>
            )
          })}
        </g>
      </svg>
      <div className="game-tools">
        <button disabled={!drawnPath.length || isSolved} onClick={() => {
          stopDrawing()
          setIsWrong(false)
          setDrawnPath(path => path.slice(0, -1))
        }}>
          <Undo2 />{t('game.undo')}
        </button>
        <button onClick={resetPath} disabled={!drawnPath.length || isSolved}>
          <RotateCcw />{t('events.bee.event.clearPath')}
        </button>
      </div>
      {isWrong && <p className="clue-warning" role="status">{t('events.bee.event.errorHint')}</p>}
    </div>
  )
}
