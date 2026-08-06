'use client'

import type { LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

type ToolButtonProps = {
  icon: LucideIcon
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
      disabled={disabled}
      className={cn(
        'group flex w-full items-center gap-3 rounded-lg border px-4 py-3 text-sm font-medium transition-all duration-150 outline-none',
        'focus-visible:ring-2 focus-visible:ring-foreground/50',
        'disabled:cursor-not-allowed disabled:opacity-40',
        active
          ? 'border-transparent bg-foreground text-background'
          : 'border-border bg-card text-foreground hover:border-foreground/30 hover:bg-white/5',
      )}
    >
      <Icon className="h-4 w-4 shrink-0 transition-transform duration-150 group-hover:scale-110" strokeWidth={2} />
      <span>{label}</span>
    </button>
  )
}
