'use client'

import { cn } from '@/lib/utils'

type IconComponent = React.FC<{ className?: string }>

type ToolButtonProps = {
  icon: IconComponent
  label: string
  onClick?: () => void
  disabled?: boolean
  active?: boolean
}

export function ToolButton({ icon: Icon, label, onClick, disabled, active }: ToolButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      disabled={disabled}
      className={cn(
        'group flex w-full min-h-11 items-center justify-center gap-2 rounded-lg border px-2 py-2 text-sm font-medium transition-colors duration-150 outline-none touch-manipulation lg:justify-start lg:gap-3 lg:px-4',
        'focus-visible:ring-2 focus-visible:ring-foreground/50',
        'disabled:cursor-not-allowed disabled:opacity-40',
        active
          ? 'border-transparent bg-foreground text-background'
          : 'border-border bg-card text-foreground hover:border-foreground/30 hover:bg-muted',
      )}
    >
      <Icon className="h-4 w-4 shrink-0 transition-transform duration-150 motion-safe:group-hover:scale-110" />
      <span>{label}</span>
    </button>
  )
}
