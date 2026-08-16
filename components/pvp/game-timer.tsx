'use client'

import { cn } from '@/lib/utils'
import { useLanguage } from '@/components/language-provider'

interface GameTimerProps {
  /** Controlled: seconds remaining, driven by parent (e.g. usePvpGame). */
  seconds: number
  /** If true, the timer is unlimited (∞) */
  isUnlimited?: boolean
}

export function GameTimer({ seconds, isUnlimited }: GameTimerProps) {
  const { t } = useLanguage()
  const minutes = Math.floor(seconds / 60)
  const secs = seconds % 60
  const formatted = isUnlimited ? '∞' : `${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
  const isUrgent = !isUnlimited && seconds <= 60

  return (
    <div className="flex flex-col items-center gap-1">
      <span className="text-[10px] font-medium uppercase tracking-[0.2em] text-muted-foreground">
        {t('pvp.timeLeft')}
      </span>
      <div
        className={cn(
          'relative rounded-xl border px-5 py-2 transition-colors',
          isUrgent
            ? 'border-destructive bg-destructive/10'
            : 'border-border bg-card',
        )}
      >
        <span
          className={cn(
            'font-mono text-2xl font-semibold tabular-nums tracking-wider transition-colors',
            isUrgent ? 'text-destructive' : 'text-foreground',
            isUrgent && seconds <= 30 && 'animate-pulse',
          )}
          aria-live="polite"
          aria-label={`Time remaining: ${minutes} minutes ${secs} seconds`}
        >
          {formatted}
        </span>
      </div>
    </div>
  )
}
