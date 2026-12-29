import { cn } from '@/lib/utils'

import Image from 'next/image'

interface PlayerCardProps {
  name: string
  subtitle: string
  avatarInitial: string
  photoURL?: string
  wins: number
  winsLabel?: string
  align?: 'left' | 'right'
  isYou?: boolean
  children?: React.ReactNode
}

export function PlayerCard({
  name,
  subtitle,
  avatarInitial,
  photoURL,
  wins,
  winsLabel,
  align = 'left',
  isYou = false,
  children,
}: PlayerCardProps) {
  const avatar = (
    <div className="relative shrink-0">
      <div
        className={cn(
          'flex size-8 items-center sm:size-11 justify-center overflow-hidden rounded-full ring-1 text-sm font-bold',
          isYou
            ? 'bg-primary/20 text-foreground ring-primary/50'
            : 'bg-secondary text-foreground ring-border',
        )}
      >
        {photoURL ? (
          <Image src={photoURL} alt={name} width={44} height={44} className="h-full w-full object-cover" />
        ) : (
          avatarInitial
        )}
      </div>
      {isYou && (
        <span className="absolute -bottom-0.5 -right-0.5 size-3 rounded-full border-2 border-card bg-primary" />
      )}
    </div>
  )

  const info = (
    <div className={cn('flex min-w-0 max-w-full flex-col items-center', align === 'right' ? 'sm:items-end sm:text-right' : 'sm:items-start')}>
      <span title={name} className="max-w-full truncate text-xs font-semibold text-foreground sm:text-sm">{name}</span>
      <span className="text-xs text-muted-foreground">{subtitle}</span>
      <div className={cn('mt-1 flex items-center gap-1.5', align === 'right' && 'flex-row-reverse')}>
        <span
          className={cn(
            'text-lg font-semibold tabular-nums leading-none',
            isYou ? 'text-foreground' : 'text-foreground',
          )}
        >
          {wins}
        </span>
        <span className="text-[11px] uppercase tracking-wide text-muted-foreground">
          {winsLabel || (wins === 1 ? 'Win' : 'Wins')}
        </span>
      </div>
      {children}
    </div>
  )

  return (
    <div className={cn('flex min-w-0 max-w-full flex-col items-center gap-1 sm:gap-3', align === 'right' ? 'sm:flex-row-reverse' : 'sm:flex-row')}>
      {avatar}
      {info}
    </div>
  )
}
