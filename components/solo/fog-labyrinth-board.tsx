'use client'

import { useEffect, useRef, useState } from 'react'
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

// ── Component ─────────────────────────────────────────────────────────────

type FogLabyrinthBoardProps = {
  state: FogState
  onStateChange: (newState: FogState) => void
  disabled?: boolean
}

export function FogLabyrinthBoard({ state, onStateChange, disabled }: FogLabyrinthBoardProps) {
  const { grid, rows, cols, player } = state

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
    <div className="relative flex flex-col items-center justify-center w-full select-none">
      <div 
        className="w-full mx-auto aspect-square grid overflow-hidden rounded-lg border-2 border-border bg-card min-w-[320px] sm:min-w-[450px] md:min-w-[550px] lg:min-w-[650px] xl:min-w-[800px] max-h-[80vh] shrink-0"
        style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`, touchAction: 'none' }}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
          {grid.map((rowCells, r) => 
            rowCells.map((cell, c) => {
              const isVisible = Math.abs(player.r - r) <= 1 && Math.abs(player.c - c) <= 1
              const isPlayerHere = player.r === r && player.c === c
              
              if (!isVisible) {
                return (
                  <div key={`${r}-${c}`} className="w-full h-full bg-black" />
                )
              }

              // Render visible cell
              let bgClass = 'bg-card'
              if (cell.type === 'wall') bgClass = 'bg-slate-800'

              return (
                <div 
                  key={`${r}-${c}`} 
                  className={cn(
                    "relative w-full h-full flex items-center justify-center",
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
      <div className="mt-4 flex items-center gap-4 text-sm font-medium text-muted-foreground">
        <div className="flex items-center gap-2">
          <KeyIcon className="w-4 h-4 text-amber-400" />
          <span>x {state.inventory.keys}</span>
        </div>
        <p>Use Arrow Keys, WASD, or Swipe to move.</p>
      </div>
    </div>
  )
}
