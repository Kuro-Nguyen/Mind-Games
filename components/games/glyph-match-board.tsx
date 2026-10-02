'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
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

function CardBack({ isSpooky }: { isSpooky?: boolean }) {
  return (
    <div className={cn(
      "absolute inset-0 [backface-visibility:hidden] flex items-center justify-center rounded-xl shadow-md border border-white/10",
      isSpooky ? "bg-purple-950 dark:bg-purple-900" : "bg-slate-700 dark:bg-slate-800"
    )}>
      {/* Pattern grid overlay */}
      <div
        className="absolute inset-0 w-full h-full rounded-xl opacity-20 pointer-events-none"
        style={{
          backgroundImage:
            'repeating-linear-gradient(45deg, currentColor 0, currentColor 1px, transparent 0, transparent 50%)',
          backgroundSize: '8px 8px',
        }}
      />
      <HelpCircle className={cn("w-8 h-8", isSpooky ? "text-purple-300/40" : "text-white/30")} />
    </div>
  )
}

function CardFace({ card, isSpooky }: { card: Card; isSpooky?: boolean }) {
  const { isMatched, specialType } = card;
  const glyphs = card.glyphs || [];
  return (
    <div
      className={cn(
        'absolute inset-0 [backface-visibility:hidden] rounded-xl border flex items-center justify-center p-2',
        isMatched
          ? 'bg-emerald-50/80 dark:bg-emerald-950/30 border-emerald-500 shadow-[0_0_15px_-3px_theme(colors.emerald.400)] opacity-70'
          : isSpooky
            ? 'bg-purple-900/20 dark:bg-purple-950/40 border-purple-500/50 shadow-md'
            : 'bg-white dark:bg-slate-200 border-border shadow-md',
      )}
      style={{ transform: 'rotateY(180deg)' }}
    >
      <div
        className={cn(
          'grid place-items-center w-full h-full gap-1 text-3xl sm:text-4xl',
          glyphs.length === 1 || specialType ? 'grid-cols-1' : 'grid-cols-2'
        )}
      >
        {specialType === 'trick' ? (
          <div>🎃</div>
        ) : specialType === 'treat' ? (
          <div>🍬</div>
        ) : (
          glyphs.map((g, i) => (
            <GlyphIcon key={i} glyph={g} className="w-6 h-6 sm:w-8 sm:h-8" />
          ))
        )}
      </div>
    </div>
  )
}

// ── Single card ───────────────────────────────────────────────────────────────

interface FlipCardProps {
  card: Card
  onClick: () => void
  disabled: boolean
  isSpooky?: boolean
}

function FlipCard({ card, onClick, disabled, isSpooky }: FlipCardProps) {
  const { isFlipped, isMatched } = card
  const showFace = isFlipped || isMatched
  
  // ADDED: Fallback to prevent crashes from Firebase dropping empty arrays
  const safeGlyphs = card.glyphs || []

  return (
    <motion.button
      type="button"
      onClick={onClick}
      disabled={disabled || isMatched}
      aria-label={`Card ${card.id}: ${isFlipped ? safeGlyphs.map((g) => `${g.color} ${g.shape}`).join(', ') : 'face down'}`}
      className={cn(
        'relative w-16 h-24 sm:w-24 sm:h-32 select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-xl',
        'transition-transform duration-150',
        !disabled && !isMatched && 'hover:scale-105 cursor-pointer',
        (disabled || isMatched) && 'cursor-default',
      )}
      style={{ perspective: '1000px' }}
      whileTap={!disabled && !isMatched ? { scale: 0.95 } : {}}
    >
      {/* 3D flip container */}
      <motion.div
        className="relative w-full h-full"
        animate={{ rotateY: showFace ? 180 : 0 }}
        transition={{ duration: 0.4, type: 'spring', stiffness: 200, damping: 20 }}
        style={{ transformStyle: 'preserve-3d' }}
      >
        <CardBack isSpooky={isSpooky} />
        <CardFace card={card} isSpooky={isSpooky} />
      </motion.div>
    </motion.button>
  )
}


// ── Progress bar ──────────────────────────────────────────────────────────────

function ProgressBar({ matched, total }: { matched: number; total: number }) {
  const pct = total === 0 ? 0 : Math.round((matched / total) * 100)
  return (
    <div className="w-full max-w-xs" aria-label={`${matched} of ${total} pairs matched`}>
      <div className="flex justify-between text-xs text-muted-foreground mb-1">
        <span>{matched} / {total} pairs</span>
        <span>{pct}%</span>
      </div>
      <div className="h-1.5 w-full rounded-full bg-border overflow-hidden">
        <motion.div
          className="h-full bg-emerald-500 rounded-full"
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.4 }}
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
      winFiredRef.current = true
      // Small delay so the last card's flip animation is visible
      const t = setTimeout(() => {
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

      // Handle Action Cards (Trick / Treat) immediately
      if (card.specialType) {
        let nextCards = [...state.cards]

        // If a normal card was already flipped, hide it immediately
        if (flippedIndices.length === 1) {
          nextCards[flippedIndices[0]] = { ...nextCards[flippedIndices[0]], isFlipped: false }
        }

        // Reveal and lock the action card
        nextCards[index] = { ...nextCards[index], isFlipped: true, isMatched: true }

        if (card.specialType === 'trick') {
          // Find all cards that are currently face down
          const faceDownIndices = nextCards
            .map((c, i) => i)
            .filter(i => !nextCards[i].isFlipped && !nextCards[i].isMatched)

          const faceDownCards = faceDownIndices.map(i => nextCards[i])
          
          // Inline Fisher-Yates shuffle for face-down cards
          for (let i = faceDownCards.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [faceDownCards[i], faceDownCards[j]] = [faceDownCards[j], faceDownCards[i]]
          }

          // Re-insert shuffled cards into their original positions
          faceDownIndices.forEach((origIdx, tempIdx) => {
            nextCards[origIdx] = faceDownCards[tempIdx]
          })
        }

        onStateChange({ ...state, cards: nextCards })
        setFlippedIndices([])
        return
      }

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
          setTimeout(() => {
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
    <div className="flex flex-col items-center gap-5 w-full">
      {/* Progress */}
      <ProgressBar matched={matchedPairs} total={totalPairs} />

      {/* Grid */}
      <div className="relative w-full max-w-3xl mx-auto flex justify-center">
        <div
          className={cn(
            'grid gap-2 sm:gap-4 justify-center items-center',
            blocked && 'pointer-events-none',
          )}
          style={{
            gridTemplateColumns: `repeat(${state.cols}, auto)`,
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
                isSpooky={state.isSpooky}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
