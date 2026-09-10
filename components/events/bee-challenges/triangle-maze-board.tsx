'use client'

import { useState, useCallback, useRef, useMemo, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import type { MazeLevel, TriangleCell } from '@/lib/triangle-maze-engine'
import { validatePath } from '@/lib/triangle-maze-engine'
import { useLanguage } from '@/components/language-provider'
import { cn } from '@/lib/utils'

// ── Constants ─────────────────────────────────────────────────────────────────

// Padding around the whole SVG so nothing clips
const SVG_PADDING = 40
// Radius of visual center dots for start/end
const CELL_DOT_R = 4.5

// ── Color tokens ─────────────────────────────────────────────────────────────

const COLORS = {
  // Triangle fills
  cellDefault:   'rgba(245, 158, 11, 0.04)',   // faint amber
  cellHover:     'rgba(245, 158, 11, 0.12)',
  cellActive:    'rgba(245, 158, 11, 0.20)',
  cellStroke:    'rgba(245, 158, 11, 0.30)',    // edge lines

  // Drawn path
  pathStroke:    '#f59e0b',                     // amber-400
  pathGlow:      'rgba(245, 158, 11, 0.45)',

  // Clue text
  clueText:       '#fde68a',                   // amber-200
}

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
  const svgRef = useRef<SVGSVGElement>(null)

  const { cells, edges, vertices, startCellId, endCellId } = levelData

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
      setTimeout(() => setIsWrong(false), 800)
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

  const pathColor = isSolved ? '#10b981' : isWrong ? '#ef4444' : COLORS.pathStroke
  const pathGlow  = isSolved ? 'rgba(16,185,129,0.5)' : isWrong ? 'rgba(239,68,68,0.5)' : COLORS.pathGlow

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <div className="relative flex flex-col items-center w-full select-none touch-none">

      {/* SVG Board */}
      <svg
        ref={svgRef}
        viewBox={viewBox}
        className="w-full max-w-[600px] cursor-crosshair touch-none"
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
        <defs>
          <filter id="path-glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* ── Layer 1: Triangle cell fills ─────────────────────────────── */}
        <g className="cells">
          {cells.map(cell => {
            const pts = cellPoints(cell)
            if (!pts) return null
            const isPath = drawnPath.includes(cell.id)
            return (
              <polygon
                key={cell.id}
                data-cell-id={cell.id}
                points={pts}
                fill={isPath ? COLORS.cellActive : COLORS.cellDefault}
                stroke={COLORS.cellStroke}
                strokeWidth="1"
                strokeLinejoin="round"
                pointerEvents="auto"
                onPointerDown={(e) => {
                  if (!isDrawing && drawnPath.length > 0 && !drawnPath.includes(cell.id)) {
                     const lastCellId = drawnPath[drawnPath.length - 1]
                     const lastCell = cellMap.get(lastCellId)
                     if (lastCell && lastCell.neighborCellIds.includes(cell.id)) {
                        setIsDrawing(true)
                        extendPath(cell.id)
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
                stroke="#1f1f1f"
                strokeWidth="6"
                strokeLinecap="round"
              />
            )
          })}
        </g>

        {/* ── Layer 2: Clue numbers ─────────────────────────────────────── */}
        <g className="clues" pointerEvents="none">
          {cells.map(cell => {
            if (cell.clueNumber === null || cell.clueNumber === 0) return null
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
                fill={COLORS.clueText}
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
                  stroke={pathGlow}
                  strokeWidth="14"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  filter="url(#path-glow)"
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
          {[
            { id: startCellId, color: '#10b981' }, // start
            { id: endCellId,   color: '#ef4444' }, // end
          ].map(({ id, color }) => {
            const cell = cellMap.get(id)
            if (!cell) return null
            return (
              <circle
                key={`node-${id}`}
                cx={cell.cx}
                cy={cell.cy}
                r={CELL_DOT_R}
                fill={color}
              />
            )
          })}
        </g>
      </svg>

      {/* ── Controls ──────────────────────────────────────────────────────── */}
      <div className="mt-4 flex items-center gap-3">
        <button
          onClick={resetPath}
          disabled={drawnPath.length === 0 && !isSolved}
          className="flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold
                     border border-amber-600/40 text-amber-400 hover:border-amber-400 hover:bg-amber-400/10
                     disabled:opacity-30 disabled:cursor-not-allowed transition-all"
        >
          <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M1 4v6h6M23 20v-6h-6" /><path d="M20.49 9A9 9 0 0 0 5.64 5.64L1 10m22 4-4.64 4.36A9 9 0 0 1 3.51 15" />
          </svg>
          {t('events.bee.event.clearPath')}
        </button>

        <div className="flex items-center gap-1.5 text-xs text-amber-600/70">
          <span className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_6px_#10b981]" />
          {t('events.bee.event.start')}
          <span className="w-2 h-2 rounded-full bg-red-500 shadow-[0_0_6px_#ef4444] ml-2" />
          {t('events.bee.event.end')}
        </div>
      </div>

      {/* ── Solved / Wrong Overlays ───────────────────────────────────────── */}
      <AnimatePresence>
        {isWrong && (
          <motion.div
            key="wrong"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 flex items-center justify-center pointer-events-none"
          >
              <span className="px-4 py-2 bg-red-500/20 border border-red-500/50 rounded-xl
                               text-red-400 font-bold text-sm backdrop-blur-sm">
                {t('events.bee.event.errorHint')}
              </span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

// ── Win overlay (used by the event page wrapper) ──────────────────────────────

interface WinOverlayProps {
  level: number
  isLastLevel: boolean
  onNextLevel: () => void
  onReset: () => void
  unlockedTag?: string | null
}

export function HexaHiveWinOverlay({
  level,
  isLastLevel,
  onNextLevel,
  onReset,
  unlockedTag,
}: WinOverlayProps) {
  const { t } = useLanguage()
  const milestone = {
    worker_bee: { 
      icon: '🐝', 
      label: t('tags.worker_bee.name'),
      classes: 'bg-amber-100/10 border border-amber-700/40 text-amber-700'
    },
    nectar: { 
      icon: '🍯', 
      label: t('tags.nectar.name'),
      classes: 'bg-gradient-to-r from-amber-500/20 to-yellow-500/20 border border-amber-400 text-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.3)] font-bold'
    },
    monarch: { 
      icon: '👑', 
      label: t('tags.monarch.name'),
      classes: 'bg-black border border-yellow-400 text-yellow-400 uppercase tracking-widest shadow-[0_0_15px_rgba(250,204,21,0.5)] font-black'
    },
  }[unlockedTag ?? '']

  return (
    <motion.div
      initial={{ opacity: 0, backdropFilter: 'blur(0px)' }}
      animate={{ opacity: 1, backdropFilter: 'blur(6px)' }}
      className="absolute inset-0 z-50 flex flex-col items-center justify-center
                 bg-amber-950/60 rounded-2xl"
    >
      <motion.div
        initial={{ scale: 0.7, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        transition={{ type: 'spring', damping: 14 }}
        className="flex flex-col items-center gap-4 bg-amber-950/90 border border-amber-500/50
                   rounded-2xl px-8 py-8 shadow-[0_0_40px_rgba(245,158,11,0.3)] max-w-xs text-center"
      >
        <span className="text-5xl">{isLastLevel ? '👑' : '🍯'}</span>
        <h3 className="text-xl font-black text-amber-300 tracking-wide">
          {isLastLevel ? t('events.bee.map.hiveConquered') : `${t('events.bee.event.level')} ${level} Complete!`}
        </h3>
        <p className="text-amber-500/70 text-sm">
          {isLastLevel
            ? 'You have conquered the Bee Challenges.'
            : 'The bees are pleased. Keep going!'}
        </p>

        {/* Tag unlock notification */}
        {milestone && (
          <div className="flex flex-col items-center gap-2 mt-2 w-full">
            <p className="text-xs font-bold text-amber-400 uppercase tracking-widest">
              {t('events.bee.event.tagUnlocked')}
            </p>
            <div className={cn("px-4 py-2 rounded-xl flex items-center justify-center gap-2 w-full", milestone.classes)}>
              <span className="text-xl">{milestone.icon}</span>
              <span>{milestone.label}</span>
            </div>
          </div>
        )}

        <div className="flex gap-3 w-full mt-1">
          <button
            onClick={onReset}
            className="flex-1 py-2 rounded-xl border border-amber-700/40 text-amber-500
                       hover:bg-amber-900/40 text-sm font-semibold transition-colors"
          >
            {t('events.bee.event.replay')}
          </button>
          {!isLastLevel && (
            <button
              onClick={onNextLevel}
              className="flex-1 py-2 rounded-xl bg-amber-500 text-amber-950 font-bold
                         hover:bg-amber-400 text-sm transition-colors shadow-[0_0_12px_rgba(245,158,11,0.4)]"
            >
              {t('events.bee.event.nextLevel')} →
            </button>
          )}
        </div>
      </motion.div>
    </motion.div>
  )
}
