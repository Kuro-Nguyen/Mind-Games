'use client'

import { useRouter } from 'next/navigation'
import { useOceanEngine } from '@/hooks/useOceanEngine'
import type { OceanLevelConfig } from '@/lib/ocean-explorer-levels'
import { Anchor, Grid2X2, RotateCcw, Undo2, RefreshCw } from 'lucide-react'
import { useRef, useEffect } from 'react'
import { useLanguage } from '@/components/language-provider'
import { EventResult, OceanFish } from '../event-shell'
import { campaigns, rewardAt } from '../campaigns'
import { useAuth } from '@/components/auth-provider'
import { saveWithRetry } from '@/lib/services/save-result'
import { updateOceanProgress } from '@/lib/services/user-stats'

const pathColors = ['#72e1d4', '#ffb570', '#ada9ff', '#f88ead', '#70caff', '#ffde70', '#b3e889', '#faa4f2']

interface BoardProps {
  levelConfig: OceanLevelConfig
  onComplete?: () => void
  isEndless?: boolean
  onReload?: () => void
}

export function OceanBoard({ levelConfig, onComplete, isEndless, onReload }: BoardProps) {
  const { t } = useLanguage()
  const {
    board,
    history,
    isLevelComplete,
    startDrawing,
    continueDrawing,
    stopDrawing,
    undo,
    reset
  } = useOceanEngine({ levelConfig })
  
  const router = useRouter()
  const { user } = useAuth()

  const boardRef = useRef<HTMLDivElement>(null)
  const lastCellRef = useRef<{r: number, c: number} | null>(null)
  const hasCompletedRef = useRef(false)

  useEffect(() => {
    if (isLevelComplete && !hasCompletedRef.current) {
      hasCompletedRef.current = true;
      if (onComplete) onComplete();
      if (user && !isEndless) {
        void saveWithRetry(() => updateOceanProgress(user.uid, levelConfig.level))
      }
    }
  }, [isLevelComplete, levelConfig.level, user, isEndless, onComplete])
  
  if (!board || board.length === 0) {
    return <p>{t('common.loading')}</p>
  }

  const handlePointerDown = (e: React.PointerEvent) => {
    if (!e.isPrimary || e.button !== 0) return
    e.preventDefault()
    const { r, c } = getCellFromEvent(e)
    if (r !== -1 && c !== -1) {
      startDrawing(r, c)
      lastCellRef.current = { r, c }
      e.currentTarget.setPointerCapture(e.pointerId)
    }
  }

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!e.isPrimary || e.buttons !== 1 || !lastCellRef.current) return
    const { r, c } = getCellFromEvent(e)

    if (r < 0 || c < 0) return
    let { r: row, c: col } = lastCellRef.current
    // Reconstruct the cells skipped between pointer events on a fast drag.
    while (row !== r || col !== c) {
      if (Math.abs(r - row) > Math.abs(c - col)) {
        row += Math.sign(r - row)
      } else {
        col += Math.sign(c - col)
      }
      continueDrawing(row, col)
    }
    lastCellRef.current = { r, c }
  }

  const handlePointerUp = (e: React.PointerEvent) => {
    if (!e.isPrimary) return
    stopDrawing()
    lastCellRef.current = null
    if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId)
  }

  const getCellFromEvent = (e: React.PointerEvent) => {
    if (!boardRef.current) return { r: -1, c: -1 }
    const rect = boardRef.current.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    
    if (x < 0 || y < 0 || x >= rect.width || y >= rect.height) {
      return { r: -1, c: -1 }
    }
    
    const c = Math.floor((x / rect.width) * levelConfig.size)
    const r = Math.floor((y / rect.height) * levelConfig.size)
    
    return { r, c }
  }

  const paths = new Map(levelConfig.fishes.map((fish, i) => [
    fish.id, { color: pathColors[i % pathColors.length], points: [] as string[] },
  ]))
  const size = levelConfig.size
  let filled = 0
  board.forEach((row, r) => row.forEach((cell, c) => {
    if (!cell.fishId || cell.order === undefined) return
    filled++
    const path = paths.get(cell.fishId)
    if (path) path.points[cell.order] = `${c + .5},${r + .5}`
  }))

  const ports = new Map(levelConfig.ports.map(({ row, col, id, targetLength }) => {
    const fish = board[row][col].fishId
    const correct = fish && paths.get(fish)?.points.length === targetLength
    return [id, { targetLength, state: !fish ? 'empty' : correct ? 'correct' : 'wrong' }]
  }))
  const matched = [...ports.values()].filter(p => p.state === 'correct').length
  const replay = () => {
    hasCompletedRef.current = false
    reset()
  }
  const reward = rewardAt('ocean', levelConfig.level)

  return (
    <section className="event-play">
      <p className="game-hint">{t('events.ui.oceanHint')}</p>
      <div className="game-surface ocean-surface">
        <div className="event-stats">
          <span><Anchor />{t('events.ui.ports')} <b>{matched} / {ports.size}</b></span>
          <span><Grid2X2 />{t('events.ui.filled')} <b>{filled} / {size * size}</b></span>
        </div>
        <div
          ref={boardRef}
          className="ocean-grid"
          style={{ gridTemplateColumns: `repeat(${size}, 1fr)`, gridTemplateRows: `repeat(${size}, 1fr)` }}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
        >
          <svg className="swim-lines" viewBox={`0 0 ${size} ${size}`} aria-hidden>
            {[...paths].map(([id, path]) => (
              <polyline key={id} points={path.points.join(' ')} stroke={path.color}
                strokeWidth=".14" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            ))}
          </svg>
          {board.map((row, r) => row.map((cell, c) => {
            const path = cell.fishId ? paths.get(cell.fishId) : undefined
            const port = cell.portId ? ports.get(cell.portId) : undefined
            const tail = cell.type === 'path' && cell.order === (path?.points.length ?? 0) - 1
            return (
              <div key={r * size + c} className="ocean-cell" data-cell={cell.type} style={{ color: path?.color }}>
                {cell.type === 'fish' && <OceanFish />}
                {port && <span className="port" data-state={port.state}>{port.targetLength}</span>}
                {tail && <span className="swim-length">{path?.points.length}</span>}
              </div>
            )
          }))}
        </div>
        <div className="game-tools">
          <button onClick={undo} disabled={history.length <= 1 || isLevelComplete}>
            <Undo2 />{t('game.undo')}
          </button>
          <button onClick={replay} disabled={isLevelComplete}>
            <RotateCcw />{t('game.reset')}
          </button>
          {onReload && <button onClick={onReload} disabled={isLevelComplete} aria-label={t('events.ui.reroll')} title={t('events.ui.reroll')}><RefreshCw /></button>}
        </div>
      </div>
      {isLevelComplete && !isEndless && (
        <EventResult id="ocean" level={levelConfig.level} reward={user ? reward : undefined}
          replay={replay}
          next={() => router.push(levelConfig.level < campaigns.ocean.total
            ? `${campaigns.ocean.url}/${levelConfig.level + 1}` : campaigns.ocean.url)} />
      )}
    </section>
  )
}
