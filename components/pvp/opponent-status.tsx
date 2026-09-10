import { cn } from '@/lib/utils'
import type { OpponentStatus } from '@/hooks/useGameEngine'
import { useLanguage } from '@/components/language-provider'

interface OpponentStatusProps {
  status: OpponentStatus
}

const STATUS_MAP: Record<OpponentStatus, { dot: string; text: string; pulse: boolean }> = {
  solving: {
    dot: 'bg-muted-foreground',
    text: 'Opponent is solving...',
    pulse: true,
  },
  finished: {
    dot: 'bg-primary',
    text: 'Opponent finished!',
    pulse: false,
  },
  disconnected: {
    dot: 'bg-destructive',
    text: 'Opponent disconnected',
    pulse: false,
  },
}

export function OpponentStatus({ status }: OpponentStatusProps) {
  const { t } = useLanguage()
  const cfg = STATUS_MAP[status]

  let text = cfg.text
  if (status === 'solving') text = t('pvp.opponentSolving')

  return (
    <div className="mt-1.5 flex items-center gap-1.5 text-[11px] text-muted-foreground">
      <span className="relative flex size-1.5">
        {cfg.pulse && (
          <span
            className={cn(
              'absolute inline-flex size-full animate-ping rounded-full opacity-75',
              cfg.dot,
            )}
          />
        )}
        <span className={cn('relative inline-flex size-1.5 rounded-full', cfg.dot)} />
      </span>
      <span className="italic">{text}</span>
    </div>
  )
}
