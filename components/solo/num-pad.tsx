'use client'

import { Eraser } from 'lucide-react'
import { cn } from '@/lib/utils'

type NumPadProps = {
  onInput: (value: number) => void
  onErase: () => void
  disabled?: boolean
}

export function NumPad({ onInput, onErase, disabled }: NumPadProps) {
  return (
    <div className="grid grid-cols-3 gap-2">
      {Array.from({ length: 9 }, (_, i) => i + 1).map((n) => (
        <button
          key={n}
          type="button"
          disabled={disabled}
          onClick={() => onInput(n)}
          className={cn(
            'flex aspect-square items-center justify-center rounded-lg border border-border bg-card text-lg font-medium text-foreground tabular-nums transition-all duration-150 outline-none',
            'hover:border-foreground/30 hover:bg-white/5',
            'focus-visible:ring-2 focus-visible:ring-foreground/50',
            'disabled:cursor-not-allowed disabled:opacity-40',
          )}
        >
          {n}
        </button>
      ))}
      <button
        type="button"
        disabled={disabled}
        onClick={onErase}
        className={cn(
          'col-span-3 flex items-center justify-center gap-2 rounded-lg border border-border bg-card py-3 text-sm font-medium text-muted-foreground transition-all duration-150 outline-none',
          'hover:border-foreground/30 hover:bg-white/5 hover:text-foreground',
          'focus-visible:ring-2 focus-visible:ring-foreground/50',
          'disabled:cursor-not-allowed disabled:opacity-40',
        )}
      >
        <Eraser className="h-4 w-4" strokeWidth={2} />
        Erase
      </button>
    </div>
  )
}
