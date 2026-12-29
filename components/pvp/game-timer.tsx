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
  const safeSeconds = Math.max(0, seconds)
  const minutes = Math.floor(safeSeconds / 60)
  const secs = safeSeconds % 60
  const formatted = isUnlimited ? '∞' : `${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
  const isUrgent = !isUnlimited && safeSeconds <= 60

  return (
    <div className="flex flex-col items-center gap-1">
      <span className="text-[10px] font-medium uppercase tracking-[0.2em] text-muted-foreground">
        {t('pvp.timeLeft')}
      </span>
      <div
        className={cn(
          'relative rounded-xl border px-2.5 py-1.5 transition-colors sm:px-5 sm:py-2',
          isUrgent
            ? 'border-red-600 dark:border-red-500 bg-red-600/10 dark:bg-red-500/10'
            : 'border-border bg-card',
        )}
      >
        <span
          className={cn(
            'font-mono text-xl sm:text-2xl tabular-nums tracking-wider transition-colors',
            isUrgent ? 'font-bold text-red-600 dark:text-red-500' : 'font-semibold text-foreground',
            isUrgent && safeSeconds <= 30 && 'animate-pulse',
          )}
          aria-live="polite"
          aria-label={isUnlimited ? 'Unlimited' : `Time remaining: ${minutes} minutes ${secs} seconds`}
        >
          {formatted}
        </span>
      </div>
    </div>
  )
}
