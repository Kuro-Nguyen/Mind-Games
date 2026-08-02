'use client'

import { cn } from '@/lib/utils'

interface GameTimerProps {
  /** Controlled: seconds remaining, driven by parent (e.g. usePvpGame). */
  seconds: number
}

export function GameTimer({ seconds }: GameTimerProps) {
  const minutes = Math.floor(seconds / 60)
  const secs = seconds % 60
  const formatted = `${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
  const isUrgent = seconds <= 60

  return (
    <div className="flex flex-col items-center gap-1">
      <span className="text-[10px] font-medium uppercase tracking-[0.2em] text-muted-foreground">
        Time Left
      </span>
      <div
        className={cn(
          'relative rounded-xl border px-5 py-2 transition-colors',
          isUrgent
            ? 'border-destructive/40 bg-destructive/10'
            : 'border-neon-cyan/30 bg-neon-cyan/5',
        )}
        style={{
          boxShadow: isUrgent
            ? '0 0 24px -6px var(--destructive)'
            : '0 0 24px -6px var(--neon-cyan)',
        }}
      >
        <span
          className={cn(
            'font-mono text-2xl font-semibold tabular-nums tracking-wider transition-colors',
            isUrgent ? 'text-destructive' : 'text-neon-cyan',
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
