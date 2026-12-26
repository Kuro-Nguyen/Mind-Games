'use client'

import { useRouter } from 'next/navigation'
import { useResultReveal } from '@/hooks/useResultReveal'
import { cn } from '@/lib/utils'
import type { GameResult } from '@/hooks/useGameEngine'
import { useLanguage } from '@/components/language-provider'
import { Trophy, Skull, Handshake, Home, RotateCcw, ArrowRight } from 'lucide-react'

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
    iconClass: 'text-foreground',
    bgClass: 'bg-card border-border',
    glowStyle: {},
    labelClass: 'text-foreground',
  },
  defeat: {
    icon: Skull,
    label: 'Defeat',
    sublabel: 'Your opponent was faster this time.',
    iconClass: 'text-foreground',
    bgClass: 'bg-card border-border',
    glowStyle: {},
    labelClass: 'text-foreground',
  },
  draw: {
    icon: Handshake,
    label: 'Draw',
    sublabel: "Time's up — neither player finished in time.",
    iconClass: 'text-foreground',
    bgClass: 'bg-card border-border',
    glowStyle: {},
    labelClass: 'text-foreground',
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
  const { t } = useLanguage()

  const isMatchOver = matchResult !== null
  const activeResult = matchResult || roundResult
  
  const reveal = useResultReveal(!!activeResult)
  if (!activeResult || !reveal) return null
  const cfg = RESULT_CONFIG[activeResult]
  const Icon = cfg.icon

  let label = cfg.label
  let sublabel = cfg.sublabel

  if (activeResult === 'victory') {
    label = t('pvp.victory')
    sublabel = t('pvp.solvedFirst')
  } else if (activeResult === 'defeat') {
    label = t('pvp.defeat')
    sublabel = t('pvp.opponentFaster')
  }

  return (
    <div
      className="result-veil fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label={`Game over: ${cfg.label}`}
    >
      {/* Card */}
      <div
        className={cn(
          'result-drop relative flex w-full max-w-sm flex-col items-center rounded-3xl border bg-card p-8 text-center shadow-2xl',
          cfg.bgClass,
        )}
        style={cfg.glowStyle}
      >
        <div className="absolute top-4 font-mono text-xs font-bold uppercase tracking-widest text-muted-foreground">
          {isMatchOver ? t('pvp.matchOver') : t('pvp.roundOver')}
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
          {label}
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">{sublabel}</p>

        {/* Time stat */}
        {timeElapsed > 0 && (
          <div className="mt-6 flex items-center gap-3 rounded-xl border border-border bg-background px-5 py-3">
            <span className="text-xs uppercase tracking-widest text-muted-foreground">
              {t('pvp.time')}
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
            {t('pvp.returnHome')}
          </button>
          
          {isMatchOver ? (
            <button
              onClick={onRematch}
              className={cn(
                'flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold transition-all subtle-active-button',
                'bg-primary text-primary-foreground hover:bg-primary/90'
              )}
            >
              <RotateCcw className="h-4 w-4" />
              {myRematch ? t('pvp.waitingOpponent') : t('pvp.rematch')}
            </button>
          ) : (
            <button
              onClick={onNextRoundReady}
              className={cn(
                'flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold transition-all subtle-active-button',
                'bg-foreground text-background hover:opacity-90'
              )}
            >
              <ArrowRight className="h-4 w-4" />
              {myReadyForNext ? t('pvp.waitingOpponent') : t('pvp.readyNextRound')}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
