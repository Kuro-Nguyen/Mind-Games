'use client'

import { useLanguage } from '@/components/language-provider'
import { useEffect, useRef } from 'react'
import { cn } from '@/lib/utils'
import { FogState, movePlayer } from '@/lib/fog-labyrinth'

// ── Inline SVGs ─────────────────────────────────────────────────────────────

function PlayerIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
      <circle cx="12" cy="8" r="4" />
      <path d="M12 14c-4.42 0-8 2.69-8 6v1h16v-1c0-3.31-3.58-6-8-6z" />
    </svg>
  )
}

function KeyIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4" />
    </svg>
  )
}

function DoorIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </svg>
  )
}

function ExitIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z" />
      <line x1="4" y1="22" x2="4" y2="15" />
    </svg>
  )
}

function WormholeIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <circle cx="12" cy="12" r="10" />
      <circle cx="12" cy="12" r="6" strokeDasharray="4 4" />
      <circle cx="12" cy="12" r="2" />
    </svg>
  )
}

function ArrowUpIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="m18 15-6-6-6 6"/>
    </svg>
  )
}

function ArrowDownIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="m6 9 6 6 6-6"/>
    </svg>
  )
}

function ArrowLeftIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="m15 18-6-6 6-6"/>
    </svg>
  )
}

function ArrowRightIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="m9 18 6-6-6-6"/>
    </svg>
  )
}

// ── Component ─────────────────────────────────────────────────────────────

type FogLabyrinthBoardProps = {
  state: FogState
  onStateChange: (newState: FogState) => void
  disabled?: boolean
}

export function FogLabyrinthBoard({ state, onStateChange, disabled }: FogLabyrinthBoardProps) {
  const { grid, rows, cols, player } = state
  const { t } = useLanguage()

  // Follow the player without rendering hundreds of off-screen fog tiles.
  const span = Math.min(11, rows, cols)
  const radius = Math.floor(span / 2)
  const top = Math.max(0, Math.min(player.r - radius, rows - span))
  const left = Math.max(0, Math.min(player.c - radius, cols - span))

  // Handle Keyboard
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (disabled) return
      let dir: 'up' | 'down' | 'left' | 'right' | null = null
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') dir = 'up'
      if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') dir = 'down'
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') dir = 'left'
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') dir = 'right'

      if (dir) {
        e.preventDefault()
        onStateChange(movePlayer(state, dir))
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [state, onStateChange, disabled])

  // Handle Swipe
  const touchStartRef = useRef<{ x: number, y: number } | null>(null)

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartRef.current = {
      x: e.touches[0].clientX,
      y: e.touches[0].clientY
    }
  }

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (disabled || !touchStartRef.current) return
    const dx = e.changedTouches[0].clientX - touchStartRef.current.x
    const dy = e.changedTouches[0].clientY - touchStartRef.current.y
    const absDx = Math.abs(dx)
    const absDy = Math.abs(dy)

    if (Math.max(absDx, absDy) > 30) {
      let dir: 'up' | 'down' | 'left' | 'right' | null = null
      if (absDx > absDy) {
        dir = dx > 0 ? 'right' : 'left'
      } else {
        dir = dy > 0 ? 'down' : 'up'
      }
      if (dir) onStateChange(movePlayer(state, dir))
    }
    touchStartRef.current = null
  }

  const getWormholeColor = (id?: number) => {
    const colors = ['text-violet-500', 'text-pink-500', 'text-cyan-500', 'text-amber-500']
    return colors[(id || 1) % colors.length]
  }

  return (
    <div className="mx-auto flex max-w-full flex-col items-center select-none" style={{ width: span * 40 }}>
      <div
        className="grid max-w-full aspect-square overflow-hidden rounded-xl border-2 border-border bg-black touch-none"
        style={{ width: '100%', gridTemplateColumns: `repeat(${span}, minmax(0, 1fr))` }}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        {grid.slice(top, top + span).map((rowCells, i) =>
          rowCells.slice(left, left + span).map((cell, j) => {
            const r = i + top
            const c = j + left
            const { r: pr, c: pc } = player
            const isVisible = Math.abs(pr - r) <= 1 && Math.abs(pc - c) <= 1
            const isPlayerHere = pr === r && pc === c;

            if (!isVisible) {
              return (
                <div key={`${r}-${c}`} className="aspect-square bg-black" />
              )
            }

            // Render visible cell
            let bgClass = 'bg-card'
            if (cell.type === 'wall') bgClass = 'bg-slate-800'

            return (
              <div
                key={`${r}-${c}`}
                className={cn(
                  "aspect-square min-w-0 relative flex items-center justify-center",
                  bgClass,
                  cell.type === 'wall' && "border border-slate-900/50"
                )}
              >
                {isPlayerHere && (
                  <PlayerIcon className="w-3/4 h-3/4 text-emerald-500 absolute z-10" />
                )}
                {!isPlayerHere && cell.type === 'start' && (
                  <div className="w-1/2 h-1/2 rounded-full bg-emerald-500/20" />
                )}
                {!isPlayerHere && cell.type === 'exit' && (
                  <ExitIcon className="w-2/3 h-2/3 text-emerald-400" />
                )}
                {!isPlayerHere && cell.type === 'key' && (
                  <KeyIcon className="w-2/3 h-2/3 text-amber-400" />
                )}
                {!isPlayerHere && cell.type === 'door' && (
                  <DoorIcon className="w-2/3 h-2/3 text-rose-500" />
                )}
                {!isPlayerHere && cell.type === 'wormhole' && (
                  <WormholeIcon className={cn("w-3/4 h-3/4 animate-spin-slow", getWormholeColor(cell.wormholeId))} />
                )}
              </div>
            )
          })
        )}
    </div>
      <div className="mt-3 flex flex-wrap justify-center items-center gap-3 text-sm font-medium text-muted-foreground">
        <span className="font-mono tabular-nums">({player.c + 1}, {player.r + 1}) / {cols}×{rows}</span>
        <div className="flex items-center gap-2">
          <KeyIcon className="w-4 h-4 text-amber-400" />
          <span>x {state.inventory?.keys || 0}</span>
        </div>
        <p className="hidden md:block">{t('game.move')}</p>
      </div>

      {/* ── Virtual D-Pad (Mobile Only) ── */}
      <div className="flex md:hidden flex-col items-center gap-1 mt-3">
        {/* Top row */}
        <button
          onClick={() => !disabled && onStateChange(movePlayer(state, 'up'))}
          disabled={disabled}
          className="size-12 bg-primary text-primary-foreground rounded-lg shadow-md active:scale-95 flex items-center justify-center disabled:opacity-50 transition-transform touch-manipulation"
          aria-label="Move up"
        >
          <ArrowUpIcon className="h-6 w-6" />
        </button>

        {/* Middle row */}
        <div className="flex gap-2">
          <button
            onClick={() => !disabled && onStateChange(movePlayer(state, 'left'))}
            disabled={disabled}
            className="size-12 bg-primary text-primary-foreground rounded-lg shadow-md active:scale-95 flex items-center justify-center disabled:opacity-50 transition-transform touch-manipulation"
            aria-label="Move left"
          >
            <ArrowLeftIcon className="h-6 w-6" />
          </button>

          <div className="size-12 flex items-center justify-center">
            {/* Center space placeholder */}
          </div>

          <button
            onClick={() => !disabled && onStateChange(movePlayer(state, 'right'))}
            disabled={disabled}
            className="size-12 bg-primary text-primary-foreground rounded-lg shadow-md active:scale-95 flex items-center justify-center disabled:opacity-50 transition-transform touch-manipulation"
            aria-label="Move right"
          >
            <ArrowRightIcon className="h-6 w-6" />
          </button>
        </div>

        {/* Bottom row */}
        <button
          onClick={() => !disabled && onStateChange(movePlayer(state, 'down'))}
          disabled={disabled}
          className="size-12 bg-primary text-primary-foreground rounded-lg shadow-md active:scale-95 flex items-center justify-center disabled:opacity-50 transition-transform touch-manipulation"
          aria-label="Move down"
        >
          <ArrowDownIcon className="h-6 w-6" />
        </button>
      </div>
    </div>
  )
}
