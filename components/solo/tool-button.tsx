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
        'focus-visible:ring-2 focus-visible:ring-neon-cyan/60',
        'disabled:cursor-not-allowed disabled:opacity-40',
        active
          ? 'border-neon-cyan/40 bg-neon-cyan/10 text-neon-cyan'
          : 'border-border bg-card/30 text-foreground hover:border-neon-cyan/40 hover:bg-neon-cyan/[0.06] hover:text-neon-cyan',
      )}
    >
      <Icon className="h-4 w-4 shrink-0 transition-transform duration-150 group-hover:scale-110" strokeWidth={1.75} />
      <span>{label}</span>
    </button>
  )
}
