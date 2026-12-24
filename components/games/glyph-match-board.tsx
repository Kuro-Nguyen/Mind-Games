'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { useLanguage } from '@/components/language-provider'
import { Circle, Square, Triangle, HelpCircle } from 'lucide-react'
import { cn } from '@/lib/utils'
import {
  type Card,
  type GlyphMatchState,
  type Glyph,
  glyphsMatch,
} from '@/lib/glyph-match'

// ── Glyph renderer ────────────────────────────────────────────────────────────

const COLOR_CLASSES: Record<string, string> = {
  red: 'text-red-500 fill-red-500/20',
  yellow: 'text-yellow-500 fill-yellow-500/20',
  green: 'text-green-500 fill-green-500/20',
  blue: 'text-blue-500 fill-blue-500/20',
}

function GlyphIcon({
  glyph,
  className,
}: {
  glyph: Glyph
  className?: string
}) {
  const cls = cn(COLOR_CLASSES[glyph.color] ?? 'text-foreground', className)

  if (glyph.shape === 'circle') return <Circle className={cls} aria-hidden="true" />
  if (glyph.shape === 'square') return <Square className={cls} aria-hidden="true" />
  return <Triangle className={cls} aria-hidden="true" />
}

// ── Card face / back ──────────────────────────────────────────────────────────

function CardBack() {
  return (
    <div className="absolute inset-0 [backface-visibility:hidden] flex items-center justify-center rounded-xl shadow-md border border-white/10 bg-slate-700 dark:bg-slate-800">
      {/* Pattern grid overlay */}
      <div
        className="absolute inset-0 w-full h-full rounded-xl opacity-20 pointer-events-none"
        style={{
          backgroundImage:
            'repeating-linear-gradient(45deg, currentColor 0, currentColor 1px, transparent 0, transparent 50%)',
          backgroundSize: '8px 8px',
        }}
      />
      <HelpCircle className="w-2/5 h-auto max-w-8 text-white/40" />
    </div>
  )
}

function CardFace({ card }: { card: Card }) {
  const { isMatched } = card
  const glyphs = card.glyphs || [];
  return (
    <div
      className={cn(
        'absolute inset-0 [backface-visibility:hidden] rounded-xl border flex items-center justify-center p-1 sm:p-2',
        isMatched
          ? 'bg-emerald-50/80 dark:bg-emerald-950/30 border-emerald-500 shadow-[0_0_15px_-3px_theme(colors.emerald.400)] opacity-70'
          : 'bg-white dark:bg-slate-200 border-border shadow-md',
      )}
      style={{ transform: 'rotateY(180deg)' }}
    >
      <div
        className={cn(
          'grid place-items-center w-full gap-0.5 sm:gap-1',
          glyphs.length === 1 ? 'grid-cols-1' : 'grid-cols-2'
        )}
      >
        {glyphs.map((g, i) => (
          <GlyphIcon key={i} glyph={g} className="h-auto w-full max-w-8" />
        ))}
      </div>
    </div>
  )
}

// ── Single card ───────────────────────────────────────────────────────────────

interface FlipCardProps {
  card: Card
  onClick: () => void
  disabled: boolean
}

function FlipCard({ card, onClick, disabled }: FlipCardProps) {
  const { isFlipped, isMatched } = card
  const { t } = useLanguage()
  const showFace = isFlipped || isMatched
  
  // ADDED: Fallback to prevent crashes from Firebase dropping empty arrays
  const safeGlyphs = card.glyphs || []

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled || isMatched}
      aria-label={`${t('game.card')} ${card.id + 1}, ${showFace ? safeGlyphs.map((g) => `${g.color} ${g.shape}`).join(', ') : t('game.faceDown')}`}
      className={cn(
        'relative block w-full aspect-[3/4] select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-xl',
        'motion-safe:transition-transform duration-150',
        !disabled && !isMatched && 'motion-safe:hover:scale-[1.03] motion-safe:active:scale-95 cursor-pointer',
        (disabled || isMatched) && 'cursor-default',
      )}
      style={{ perspective: '1000px' }}
    >
      {/* 3D flip container */}
      <div
        className="relative w-full h-full motion-safe:transition-transform duration-300 ease-out"
        style={{ transformStyle: 'preserve-3d', transform: showFace ? 'rotateY(180deg)' : 'rotateY(0deg)' }}
      >
        <CardBack />
        <CardFace card={card} />
      </div>
    </button>
  )
}


// ── Progress bar ──────────────────────────────────────────────────────────────

function ProgressBar({ matched, total }: { matched: number; total: number }) {
  const { t } = useLanguage()
  const pct = total === 0 ? 0 : Math.round((matched / total) * 100)
  return (
    <div className="w-full max-w-xs" role="progressbar" aria-label={t('game.pairs')} aria-valuenow={matched} aria-valuemax={total}>
      <div className="flex justify-between text-xs text-muted-foreground mb-1">
        <span>{matched} / {total} {t('game.pairs')}</span>
        <span>{pct}%</span>
      </div>
      <div className="h-1.5 w-full rounded-full bg-border overflow-hidden">
        <div
          className="h-full bg-emerald-500 rounded-full origin-left motion-safe:transition-transform duration-300"
          style={{ transform: `scaleX(${pct / 100})` }}
        />
      </div>
    </div>
  )
}

// ── Board component ───────────────────────────────────────────────────────────

export interface GlyphMatchBoardProps {
  state: GlyphMatchState
  onStateChange: (state: GlyphMatchState & { isComplete?: boolean }) => void
  disabled?: boolean
  onComplete?: () => void
  onWin?: () => void
  onProgress?: (progress: number) => void
}

export function GlyphMatchBoard({
  state,
  onStateChange,
  disabled = false,
  onComplete,
  onWin,
  onProgress,
}: GlyphMatchBoardProps) {
  // Indices of the two currently flipped (not yet resolved) cards
  const [flippedIndices, setFlippedIndices] = useState<number[]>([])
  // Block all input while mismatch timeout runs
  const [blocked, setBlocked] = useState(false)
  // Whether the board is visually solved (all matched)
  const allMatched = state.cards.length > 0 && state.cards.every((c) => c.isMatched)
  const mismatchTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  useEffect(() => () => {
    if (mismatchTimer.current) clearTimeout(mismatchTimer.current)
  }, [])
  const winFiredRef = useRef(false)

  const matchedPairs = state.cards.filter((c) => c.isMatched).length / 2
  const totalPairs = state.cards.length / 2

  useEffect(() => {
    if (totalPairs > 0 && onProgress) {
      onProgress(matchedPairs / totalPairs)
    }
  }, [matchedPairs, totalPairs, onProgress])

  // Fire exactly once when all cards are matched
  useEffect(() => {
    if (allMatched && !winFiredRef.current) {
      // Small delay so the last card's flip animation is visible
      const t = setTimeout(() => {
        winFiredRef.current = true
        onStateChange({ ...state, isComplete: true })
        if (onComplete) onComplete()
        if (onWin) onWin()
      }, 500)
      return () => clearTimeout(t)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allMatched, onComplete, onWin])

  const handleCardClick = useCallback(
    (index: number) => {
      if (disabled || blocked) return
      const card = state.cards[index]
      if (card.isMatched || card.isFlipped) return
      if (flippedIndices.includes(index)) return

      if (flippedIndices.length === 0) {
        // First flip — reveal the card in state
        const newCards = state.cards.map((c, i) =>
          i === index ? { ...c, isFlipped: true } : c,
        )
        onStateChange({ ...state, cards: newCards })
        setFlippedIndices([index])
      } else if (flippedIndices.length === 1) {
        const firstIdx = flippedIndices[0]
        const firstCard = state.cards[firstIdx]

        // Reveal the second card
        const newCards = state.cards.map((c, i) =>
          i === index ? { ...c, isFlipped: true } : c,
        )

        if (glyphsMatch(firstCard.glyphs, card.glyphs)) {
          // ── Match ──────────────────────────────────────────────────
          const matchedCards = newCards.map((c, i) =>
            i === firstIdx || i === index ? { ...c, isMatched: true, isFlipped: true } : c,
          )
          onStateChange({ ...state, cards: matchedCards })
          setFlippedIndices([])
        } else {
          // ── Mismatch ───────────────────────────────────────────────
          onStateChange({ ...state, cards: newCards })
          setFlippedIndices([firstIdx, index])
          setBlocked(true)
          mismatchTimer.current = setTimeout(() => {
            // Hide both mismatched cards
            const hiddenCards = state.cards.map((c, i) =>
              i === firstIdx || i === index ? { ...c, isFlipped: false } : c,
            )
            onStateChange({ ...state, cards: hiddenCards })
            setFlippedIndices([])
            setBlocked(false)
          }, 500)
        }
      }
    },
    [disabled, blocked, flippedIndices, state, onStateChange],
  )


  return (
    <div className="mx-auto flex max-w-full flex-col items-center gap-4" style={{ width: state.cols * 92 }}>
      {/* Progress */}
      <ProgressBar matched={matchedPairs} total={totalPairs} />

      {/* Grid */}
      <div className="relative w-full max-w-3xl mx-auto flex justify-center">
        <div
          className={cn(
            'grid w-full gap-1.5 sm:gap-3',
            blocked && 'pointer-events-none',
          )}
          style={{
            gridTemplateColumns: `repeat(${state.cols}, minmax(0, 1fr))`,
          }}
          role="grid"
          aria-label="Glyph Match board"
        >
          {state.cards.map((card, i) => (
            <div key={card.id} role="gridcell">
              <FlipCard
                card={card}
                onClick={() => handleCardClick(i)}
                disabled={disabled || blocked}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
