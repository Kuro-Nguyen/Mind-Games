'use client'

import { useRouter } from 'next/navigation'
import { Trophy, Skull, Handshake, Home, RotateCcw, ArrowRight } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { GameResult } from '@/lib/use-pvp-game'

interface GameOverOverlayProps {
  matchResult: GameResult
  roundResult: GameResult
  timeElapsed: number
  myReadyForNext?: boolean
  myRematch?: boolean
  onNextRoundReady?: () => void
  onRematch?: () => void
}

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

const RESULT_CONFIG = {
  victory: {
    icon: Trophy,
    label: 'Victory',
    sublabel: 'You solved it first — well played!',
    iconClass: 'text-neon-amber',
    bgClass: 'bg-neon-amber/10 border-neon-amber/30',
    glowStyle: { boxShadow: '0 0 80px -20px var(--neon-amber)' },
    labelClass: 'text-neon-amber',
  },
  defeat: {
    icon: Skull,
    label: 'Defeat',
    sublabel: 'Your opponent was faster this time.',
    iconClass: 'text-neon-rose',
    bgClass: 'bg-neon-rose/10 border-neon-rose/30',
    glowStyle: { boxShadow: '0 0 80px -20px var(--neon-rose)' },
    labelClass: 'text-neon-rose',
  },
  draw: {
    icon: Handshake,
    label: 'Draw',
    sublabel: "Time's up — neither player finished in time.",
    iconClass: 'text-neon-cyan',
    bgClass: 'bg-neon-cyan/10 border-neon-cyan/30',
    glowStyle: { boxShadow: '0 0 80px -20px var(--neon-cyan)' },
    labelClass: 'text-neon-cyan',
  },
}

export function GameOverOverlay({ 
  matchResult, 
  roundResult, 
  timeElapsed, 
  myReadyForNext, 
  myRematch, 
  onNextRoundReady, 
  onRematch 
}: GameOverOverlayProps) {
  const router = useRouter()

  const isMatchOver = matchResult !== null
  const activeResult = matchResult || roundResult
  
  if (!activeResult) return null

  const cfg = RESULT_CONFIG[activeResult]
  const Icon = cfg.icon

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label={`Game over: ${cfg.label}`}
    >
      {/* Card */}
      <div
        className={cn(
          'relative flex w-full max-w-sm flex-col items-center rounded-3xl border bg-card p-8 text-center shadow-2xl',
          cfg.bgClass,
        )}
        style={cfg.glowStyle}
      >
        <div className="absolute top-4 font-mono text-xs font-bold uppercase tracking-widest text-muted-foreground">
          {isMatchOver ? 'Match Over' : 'Round Over'}
        </div>

        {/* Icon badge */}
        <div
          className={cn(
            'mb-6 mt-4 flex h-20 w-20 items-center justify-center rounded-full border-2',
            cfg.bgClass,
          )}
        >
          <Icon className={cn('h-10 w-10', cfg.iconClass)} strokeWidth={1.5} />
        </div>

        {/* Result label */}
        <h2 className={cn('text-4xl font-bold tracking-tight', cfg.labelClass)}>
          {cfg.label}
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">{cfg.sublabel}</p>

        {/* Time stat */}
        {timeElapsed > 0 && (
          <div className="mt-6 flex items-center gap-3 rounded-xl border border-border bg-background px-5 py-3">
            <span className="text-xs uppercase tracking-widest text-muted-foreground">
              Time
            </span>
            <span className="font-mono text-xl font-semibold tabular-nums text-foreground">
              {formatTime(timeElapsed)}
            </span>
          </div>
        )}

        {/* Actions */}
        <div className="mt-8 flex w-full flex-col gap-3">
          <button
            onClick={() => router.push('/')}
            className="flex items-center justify-center gap-2 rounded-xl border border-border bg-card px-4 py-3 text-sm font-semibold text-foreground transition-colors hover:bg-secondary"
          >
            <Home className="h-4 w-4" />
            Return to Home
          </button>
          
          {isMatchOver ? (
            <button
              onClick={onRematch}
              className={cn(
                'flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold transition-all',
                activeResult === 'victory'
                  ? 'bg-neon-amber text-primary-foreground shadow-[0_0_24px_-6px_var(--neon-amber)] hover:brightness-110'
                  : 'bg-neon-cyan text-primary-foreground shadow-[0_0_24px_-6px_var(--neon-cyan)] hover:brightness-110',
              )}
            >
              <RotateCcw className="h-4 w-4" />
              {myRematch ? 'Waiting for opponent...' : 'Rematch'}
            </button>
          ) : (
            <button
              onClick={onNextRoundReady}
              className={cn(
                'flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold transition-all',
                'bg-foreground text-background hover:opacity-90'
              )}
            >
              <ArrowRight className="h-4 w-4" />
              {myReadyForNext ? 'Waiting for opponent...' : 'Ready for Next Round'}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
