'use client'

import { useEffect, useState } from 'react'
import { useLanguage } from '@/components/language-provider'

// ── Game tutorial content ─────────────────────────────────────────────────────

interface TutorialContent {
  title: string
  icon: string
  rules: string[]
  tip?: string
}

const GAME_TUTORIALS: Record<string, TutorialContent> = {
  sudoku: {
    title: 'Sudoku',
    icon: '🔢',
    rules: [
      'Fill the 9×9 grid so every row, column, and 3×3 box contains the digits 1–9 exactly once.',
      'Gray cells are pre-filled clues — they cannot be changed.',
      'Use the numpad or keyboard (1–9) to enter a digit. Press 0 or Backspace to erase.',
      'Toggle Notes mode (N key) to pencil in candidates without committing.',
      'No guessing is ever required — every puzzle has a unique logical solution.',
    ],
    tip: 'Start with rows, columns, or boxes that already have the most digits filled in.',
  },
  minesweeper: {
    title: 'Minesweeper',
    icon: '💣',
    rules: [
      'Left-click a cell to reveal it. The number shown tells you how many of its 8 neighbors contain mines.',
      'Right-click (or long-press on mobile) to place a flag on a cell you suspect contains a mine.',
      'Clear every safe cell without detonating a mine to win.',
      'The first click is always safe — the board is generated after you click.',
      'A blank cell (no number) means none of its neighbors contain mines; its neighbors are revealed automatically.',
    ],
    tip: 'If a numbered cell already has the correct number of adjacent flags, you can safely reveal its remaining neighbors.',
  },
  shikaku: {
    title: 'Shikaku',
    icon: '▭',
    rules: [
      'Divide the grid into non-overlapping rectangles (including squares).',
      'Each rectangle must contain exactly one numbered clue.',
      'The number tells you the exact area of the rectangle (in cells).',
      'Every cell in the grid must belong to exactly one rectangle.',
      'Drag from a numbered cell to draw its rectangle.',
    ],
    tip: 'A clue of 1 is already solved — it occupies only itself.',
  },
  'water-sort': {
    title: 'Water Sort',
    icon: '🧪',
    rules: [
      'Pour the top layer of one tube into another tube to sort the colored liquids.',
      'You can only pour into a tube if it is empty, or if its top color matches the color you are pouring.',
      'The tube you are pouring into must have enough empty space to receive the liquid.',
      'The puzzle is solved when every tube contains only one color (or is empty).',
      'There is no move limit — take your time.',
    ],
    tip: 'Try to free up an empty tube early — it acts as a temporary buffer.',
  },
  kakuro: {
    title: 'Kakuro',
    icon: '➕',
    rules: [
      'Fill white cells with digits 1–9 so that each contiguous run sums to its clue.',
      'A diagonal clue cell shows the down-sum (top-right) and the across-sum (bottom-left).',
      'No digit may repeat within a single run (row or column segment).',
      'Black cells are walls and remain empty.',
      'Every puzzle has a unique solution deducible by logic alone.',
    ],
    tip: 'A run of length 2 with sum 3 must be 1+2. Use known combinations to eliminate options.',
  },
  queens: {
    title: 'Queens',
    icon: '♛',
    rules: [
      'Place exactly one queen per colored region on the board.',
      'No two queens may share the same row, column, or diagonal — not even diagonally adjacent cells.',
      'The total number of queens equals the number of distinct colored regions.',
      'Click a cell once to mark it, click again to place a queen, click a third time to clear it.',
      'All regions must be covered for the puzzle to be solved.',
    ],
    tip: 'If a row or column can only host one queen candidate, place it immediately.',
  },
  pipes: {
    title: 'Pipes',
    icon: '🔧',
    rules: [
      'Rotate the pipe tiles so every pipe connects to form a single closed network.',
      'Click a tile to rotate it 90° clockwise.',
      'There must be no open (unconnected) pipe ends anywhere on the board.',
      'All tiles must be part of the network — isolated sections are not allowed.',
      'The solution is reached when every connection is matched and there are no loose ends.',
    ],
    tip: 'Fix the corner and edge tiles first — they have fewer valid orientations.',
  },
  binairo: {
    title: 'Binairo (Takuzu)',
    icon: '⬤',
    rules: [
      'Fill the grid with circles (○) and squares (■) — one per cell.',
      'No three consecutive cells in the same row or column may contain the same symbol.',
      'Each row and each column must have an equal number of circles and squares.',
      'No two rows may be identical; no two columns may be identical.',
      'Gray pre-filled cells are fixed clues that cannot be changed.',
    ],
    tip: 'When two of the same symbol are adjacent, the cells on both sides must be the other symbol.',
  },
  bridges: {
    title: 'Bridges (Hashi)',
    icon: '🌉',
    rules: [
      'Connect all islands with bridges so that each island\'s bridge count matches its number.',
      'Bridges run horizontally or vertically and may not cross each other.',
      'At most two bridges may connect any pair of islands.',
      'The finished puzzle must be fully connected — you must be able to reach every island from any other.',
      'Click an island to select it, then click a neighbor to add a bridge. Click the same pair again to cycle: 1 → 2 → 0.',
    ],
    tip: 'An island with value 1 that has only one neighbor is immediately solved.',
  },
  futoshiki: {
    title: 'Futoshiki',
    icon: '≶',
    rules: [
      'Fill the grid with digits 1–N (where N is the grid size) so every row and column contains each digit exactly once.',
      'Respect the inequality signs between adjacent cells: the larger digit must be on the open side of the arrow.',
      'Pre-filled cells are fixed clues and cannot be changed.',
      'Inequality constraints can appear both horizontally and vertically.',
      'No guessing is needed — every puzzle has a unique logical solution.',
    ],
    tip: 'If a cell\'s inequality forces it to be the largest or smallest in its row/column, its value is determined.',
  },
  lits: {
    title: 'LITS',
    icon: '🟦',
    rules: [
      'Shade exactly 4 cells in each region to form an L, I, T, or S tetromino shape.',
      'All shaded cells across the entire grid must form one single connected group.',
      'No 2×2 block of cells may be entirely shaded.',
      'Two tetrominoes of the same shape (even if rotated or reflected) may not touch each other side-by-side.',
      'Click a cell to toggle its shading.',
    ],
    tip: 'Small regions often have very few valid tetromino placements — solve them first to constrain neighbors.',
  },
  'light-up': {
    title: 'Light Up (Akari)',
    icon: '💡',
    rules: [
      'Place light bulbs on white cells to illuminate the entire grid.',
      'A bulb illuminates its own cell plus every cell in its row and column until a black wall blocks it.',
      'Every white cell must be illuminated — not a single one may remain dark.',
      'Two bulbs must never be able to see each other (no two bulbs in the same row/column with no wall between them).',
      'Numbered black walls show exactly how many bulbs must be placed in the 4 adjacent cells.',
    ],
    tip: 'A wall with clue "0" means none of its neighbors can hold a bulb — a powerful constraint to propagate immediately.',
  },
  'shift-maze': {
    title: 'Shift Maze',
    icon: '🔄',
    rules: [
      'Slide entire rows left/right or columns up/down to connect the pipes.',
      'The grid wraps around (toroidal) — pipes pushed off one edge reappear on the opposite side.',
      'Form a continuous, unbroken path from the Start point to the End point to win.',
      'Use the arrow buttons along the edges of the grid to shift the rows and columns.',
    ],
    tip: 'Slide rows and columns to connect the path. The Start (Blue) and End (Red) points are locked in place. When a pipe gets pushed off the edge, it wraps around to the other side.',
  },
  'tents-and-trees': {
    title: 'Tents & Trees',
    icon: '⛺',
    rules: [
      'Place a tent next to each tree (horizontally or vertically, but not diagonally).',
      'No two tents can touch each other, not even diagonally.',
      'The numbers outside the grid show exactly how many tents are in each row and column.',
      'Click an empty cell to cycle between Empty, Grass (X marker), and Tent.',
    ],
    tip: 'Find rows or columns with a clue of 0 and fill them with grass. Tents must be attached to a tree, so fill grass in areas far from any trees.',
  },
}


// ── Component ─────────────────────────────────────────────────────────────────

interface TutorialModalProps {
  /** Game identifier matching the keys in GAME_TUTORIALS */
  gameId: string
  /** Controlled open state — set to true to show the modal */
  open: boolean
  /** Called when the user dismisses the modal */
  onClose: () => void
}

/**
 * TutorialModal — displays per-game rules.
 *
 * First-visit auto-open behaviour:
 *   On mount, reads `localStorage.getItem('hasSeenTutorial_<gameId>')`.
 *   If the flag is absent, the modal opens automatically.
 *   After the modal closes the flag is written, suppressing future auto-opens.
 *
 * Accessibility:
 *   role="dialog", aria-modal, aria-labelledby, Escape-to-close, backdrop-click-to-close.
 *
 * Hydration safety:
 *   localStorage is only accessed inside useEffect (never during the initial render).
 */
export function TutorialModal({ gameId, open, onClose }: TutorialModalProps) {
  const { t } = useLanguage()
  // Whether the component has mounted on the client (guards SSR hydration)
  const [mounted, setMounted] = useState(false)

  /* ── Mount guard (SSR-safe) ─────────────────────────────────────────────── */
  useEffect(() => {
    setMounted(true)
  }, [])

  /* ── Write the "seen" flag whenever the modal closes ───────────────────── */
  useEffect(() => {
    if (!mounted) return
    if (!open) {
      // Persist after close so auto-open only fires once per game per browser
      try {
        localStorage.setItem(`hasSeenTutorial_${gameId}`, 'true')
      } catch {
        // Silently ignore private-browsing / storage-full errors
      }
    }
  }, [open, mounted, gameId])

  /* ── Escape-to-close ────────────────────────────────────────────────────── */
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  const content = GAME_TUTORIALS[gameId]
  const gameKey = gameId === 'water-sort' ? 'waterSort' : gameId

  if (!open || !content) return null

  // Fallback to English content if translation is missing or returns the raw key string
  const rawRules = t(`tutorial.games.${gameKey}.rules`)
  const rules = Array.isArray(rawRules) ? rawRules : content.rules

  const rawTip = t(`tutorial.games.${gameKey}.tip`)
  const tip = typeof rawTip === 'string' && rawTip !== `tutorial.games.${gameKey}.tip` ? rawTip : content.tip

  return (
    /* ── Backdrop ─────────────────────────────────────────────────────────── */
    <div
      className="fixed inset-0 z-[100] flex items-end justify-center p-4 sm:items-center"
      aria-hidden="false"
    >
      {/* Scrim */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* ── Dialog panel ──────────────────────────────────────────────────── */}
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="tutorial-modal-title"
        className="
          relative z-10 w-full max-w-md
          rounded-xl border border-border bg-card
          shadow-2xl overflow-hidden
          max-h-[85vh] flex flex-col
        "
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <div className="flex items-center gap-3">
            <span className="text-2xl" aria-hidden="true">{content.icon}</span>
            <h2
              id="tutorial-modal-title"
              className="text-base font-semibold text-foreground"
            >
              {t('tutorial.howToPlay').replace('{game}', content.title)}
            </h2>
          </div>

          {/* Close button */}
          <button
            type="button"
            aria-label="Close tutorial"
            onClick={onClose}
            className="
              flex size-7 items-center justify-center rounded-md
              text-muted-foreground transition-colors
              hover:bg-muted hover:text-foreground
              focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60
            "
          >
            <svg viewBox="0 0 24 24" fill="none" className="size-4" aria-hidden="true">
              <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        <div className="overflow-y-auto px-5 py-4 space-y-3">
          <ul className="space-y-2.5">
            {rules.map((rule: string, i: number) => (
              <li key={i} className="flex gap-3 text-sm text-foreground/90 leading-relaxed">
                {/* Step number badge */}
                <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-primary/15 text-[10px] font-bold text-primary">
                  {i + 1}
                </span>
                <span>{rule}</span>
              </li>
            ))}
          </ul>

          {tip && (
            <div className="mt-4 rounded-lg border border-amber-500/20 bg-amber-500/10 px-4 py-3">
              <p className="text-xs font-medium text-amber-600 dark:text-amber-400">
                {t('tutorial.proTip')}
              </p>
              <p className="mt-1 text-sm text-foreground/80 leading-relaxed">
                {tip}
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex justify-end border-t border-border px-5 py-3">
          <button
            type="button"
            onClick={onClose}
            className="
              rounded-lg bg-primary px-5 py-2
              text-sm font-medium text-primary-foreground
              transition-opacity hover:opacity-90
              focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60
            "
          >
            {t('tutorial.gotIt')}
          </button>
        </div>
      </div>
    </div>
  )
}

// Re-export for external consumers that only need the first-visit check logic
export function useAutoTutorial(gameId: string, setOpen: (v: boolean) => void) {
  useEffect(() => {
    try {
      const seen = localStorage.getItem(`hasSeenTutorial_${gameId}`)
      if (!seen) setOpen(true)
    } catch {
      // Ignore storage errors (private browsing, etc.)
    }
  }, [gameId, setOpen])
}
