'use client'

import { useLanguage } from '@/components/language-provider'
import { cn } from '@/lib/utils'

// ── Inline SVG Icons ──────────────────────────────────────────────────────────
function IconEraser({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path d="M20 20H7L3 16l10-10 7 7-4 4" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M6.5 17.5l4-4" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
    </svg>
  )
}

// ── Component ─────────────────────────────────────────────────────────────────
type NumPadProps = {
  onInput: (value: number) => void
  onErase: () => void
  disabled?: boolean
  compact?: boolean
}

export function NumPad({ onInput, onErase, disabled, compact = false }: NumPadProps) {
  const { t } = useLanguage()
  return (
    <div role="group" aria-label={t('solo.input')} className={cn("grid gap-1 sm:gap-2", compact ? "grid-cols-5 sm:grid-cols-10" : "grid-cols-3")}>
      {Array.from({ length: 9 }, (_, i) => i + 1).map((n) => (
        <button
          key={n}
          type="button"
          disabled={disabled}
          onClick={() => onInput(n)}
          className={cn(
            'flex min-h-11 sm:min-h-12 items-center justify-center rounded-lg border border-border bg-card text-lg font-medium text-foreground tabular-nums transition-colors touch-manipulation duration-150 outline-none',
            'hover:border-foreground/30 hover:bg-muted active:bg-accent',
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
          !compact && 'col-span-3',
          'flex items-center justify-center gap-2 rounded-lg border border-border bg-card min-h-11 text-sm font-medium text-muted-foreground transition-colors touch-manipulation duration-150 outline-none',
          'hover:border-foreground/30 hover:bg-muted active:bg-accent hover:text-foreground',
          'focus-visible:ring-2 focus-visible:ring-foreground/50',
          'disabled:cursor-not-allowed disabled:opacity-40',
        )}
      >
        <IconEraser className="h-4 w-4" />
        <span className={compact ? 'sr-only' : undefined}>{t('game.erase')}</span>
      </button>
    </div>
  )
}
