'use client'

import NextImage from 'next/image'

import { useEffect, useState } from 'react'
import { GridExample } from '@/components/games/grid-example'
import { isGridGame } from '@/lib/grid-puzzles'
import { useLanguage } from '@/components/language-provider'

// ── Game tutorial content ─────────────────────────────────────────────────────

type TutorialPage = {
  text: string;
  media?: string | string[];
  isTip?: boolean;
};

interface TutorialContent {
  title: string
  icon: string
  rules?: (string | { text: string; image?: string })[]
  tip?: string | { text: string; image?: string }
  pages?: TutorialPage[]
}

const GAME_TUTORIALS: Record<string, TutorialContent> = {
  'flip': {
    title: 'Flip',
    icon: '☀️',
    pages: [1,2,3].map(n=>({ text: `tutorial.games.flip.page${n}`, isTip: n===3 })),
  },
  'fold': {
    title: 'Fold',
    icon: '📄',
    pages: [1,2,3].map(n=>({ text: `tutorial.games.fold.page${n}`, isTip: n===3 })),
  },
  'twiddle': {
    title: 'Twiddle',
    icon: '🔄',
    pages: [1,2,3].map(n=>({ text: `tutorial.games.twiddle.page${n}`, isTip: n===3 })),
  },
  'grid-shift': {
    title: 'Grid Shift',
    icon: '↔️',
    pages: [1,2,3].map(n=>({ text: `tutorial.games.grid-shift.page${n}`, isTip: n===3 })),
  },
  'untangle': {
    title: 'Untangle',
    icon: '🧶',
    pages: [1,2,3].map(n=>({ text: `tutorial.games.untangle.page${n}`, isTip: n===3 })),
  },
  sudoku: {
    title: 'Sudoku',
    icon: '🔢',
    pages: [
      { text: "tutorial.games.sudoku.page1", media: "/tutorials/sudoku/rule-basic.png" },
      { text: "tutorial.games.sudoku.page2", media: "/tutorials/sudoku/input-controls.png" },
      { text: "tutorial.games.sudoku.page3", media: "/tutorials/sudoku/notes-mode.gif" },
      { text: "tutorial.games.sudoku.page4", media: "/tutorials/sudoku/pro-tip.png", isTip: true },
    ]
  },
  minesweeper: {
    title: 'Minesweeper',
    icon: '💣',
    pages: [
      { text: "tutorial.games.minesweeper.page1", media: "/tutorials/minesweeper/number-hint.gif" },
      { text: "tutorial.games.minesweeper.page2", media: "/tutorials/minesweeper/place-flag.gif" },
      { text: "tutorial.games.minesweeper.page3", media: "/tutorials/minesweeper/empty-cascade.gif" },
      { text: "tutorial.games.minesweeper.page4", media: "/tutorials/minesweeper/chording-tip.gif", isTip: true },
    ]
  },
  shikaku: {
    title: 'Shikaku',
    icon: '▭',
    pages: [
      { text: "tutorial.games.shikaku.page1", media: "/tutorials/shikaku/draw-basic.gif" },
      { text: "tutorial.games.shikaku.page2", media: "/tutorials/shikaku/area-rule.gif" },
      { text: "tutorial.games.shikaku.page3", media: "/tutorials/shikaku/full-coverage.gif" },
      { text: "tutorial.games.shikaku.page4", media: "/tutorials/shikaku/pro-tip.png", isTip: true },
    ]
  },
  'water-sort': {
    title: 'Water Sort',
    icon: '🧪',
    pages: [
      { text: "tutorial.games.waterSort.page1", media: "/tutorials/water-sort/pour-basic.gif" },
      { text: "tutorial.games.waterSort.page2", media: "/tutorials/water-sort/color-match.gif" },
      { text: "tutorial.games.waterSort.page3", media: "/tutorials/water-sort/space-limit.gif" },
      { text: "tutorial.games.waterSort.page4", media: "/tutorials/water-sort/pro-tip.png", isTip: true },
    ]
  },
  kakuro: {
    title: 'Kakuro',
    icon: '➕',
    pages: [
      { text: "tutorial.games.kakuro.page1", media: "/tutorials/kakuro/clues-and-sums.gif" },
      { text: "tutorial.games.kakuro.page2", media: "/tutorials/kakuro/no-repeat.gif" },
      { text: "tutorial.games.kakuro.page3", media: "/tutorials/kakuro/input-number.gif" },
      { text: "tutorial.games.kakuro.page4", media: "/tutorials/kakuro/pro-tip.png", isTip: true },
    ]
  },
  queens: {
    title: 'Queens',
    icon: '♛',
    pages: [
      { text: "tutorial.games.queens.page1", media: "/tutorials/queens/one-per-region.gif" },
      { text: "tutorial.games.queens.page2", media: "/tutorials/queens/conflict-rule.gif" },
      { text: "tutorial.games.queens.page3", media: "/tutorials/queens/click-controls.gif" },
      { text: "tutorial.games.queens.page4", media: "/tutorials/queens/pro-tip.png", isTip: true },
    ]
  },
  pipes: {
    title: 'Pipes',
    icon: '🔧',
    pages: [
      { text: "tutorial.games.pipes.page1", media: "/tutorials/pipes/rotate-pipe.gif" },
      { text: "tutorial.games.pipes.page2", media: "/tutorials/pipes/no-loose-ends.gif" },
      { text: "tutorial.games.pipes.page3", media: "/tutorials/pipes/single-network.gif" },
      { text: "tutorial.games.pipes.page4", media: "/tutorials/pipes/pro-tip.gif", isTip: true },
    ]
  },
  binairo: {
    title: 'Binairo (Takuzu)',
    icon: '⬤',
    pages: [
      { text: "tutorial.games.binairo.page1", media: "/tutorials/binairo/input-symbols.gif" },
      { text: "tutorial.games.binairo.page2", media: "/tutorials/binairo/no-triplets.gif" },
      { text: "tutorial.games.binairo.page3", media: "/tutorials/binairo/equal-balance.gif" },
      { text: "tutorial.games.binairo.page4", media: "/tutorials/binairo/pro-tip.gif", isTip: true },
    ]
  },
  bridges: {
    title: 'Bridges (Hashi)',
    icon: '🌉',
    pages: [
      { text: "tutorial.games.bridges.page1", media: "/tutorials/bridges/build-bridge.gif" },
      { text: "tutorial.games.bridges.page2", media: "/tutorials/bridges/double-bridge.gif" },
      { text: "tutorial.games.bridges.page3", media: "/tutorials/bridges/no-crossing.gif" },
      { text: "tutorial.games.bridges.page4", media: "/tutorials/bridges/pro-tip.gif", isTip: true },
    ]
  },
  futoshiki: {
    title: 'Futoshiki',
    icon: '≶',
    pages: [
      { text: "tutorial.games.futoshiki.page1", media: "/tutorials/futoshiki/basic-rules.gif" },
      { text: "tutorial.games.futoshiki.page2", media: "/tutorials/futoshiki/inequality-rule.gif" },
      { text: "tutorial.games.futoshiki.page3", media: "/tutorials/futoshiki/fixed-clues.gif" },
      { text: "tutorial.games.futoshiki.page4", media: "/tutorials/futoshiki/pro-tip.gif", isTip: true },
    ]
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
    pages: [
      { text: "tutorial.games.light-up.page1", media: "/tutorials/light-up/illuminate.gif" },
      { text: "tutorial.games.light-up.page2", media: "/tutorials/light-up/no-conflict.gif" },
      { text: "tutorial.games.light-up.page3", media: "/tutorials/light-up/numbered-walls.gif" },
      { text: "tutorial.games.light-up.page4", media: "/tutorials/light-up/pro-tip.gif", isTip: true },
    ]
  },
  'shift-maze': {
    title: 'Shift Maze',
    icon: '🔄',
    pages: [
      { text: "tutorial.games.shift-maze.page1", media: "/tutorials/shift-maze/slide-rows.gif" },
      { text: "tutorial.games.shift-maze.page2", media: "/tutorials/shift-maze/wrap-around.gif" },
      { text: "tutorial.games.shift-maze.page3", media: "/tutorials/shift-maze/connect-path.gif" },
      { text: "tutorial.games.shift-maze.page4", media: "/tutorials/shift-maze/pro-tip.gif", isTip: true },
    ]
  },
  'tents-and-trees': {
    title: 'Tents & Trees',
    icon: '⛺',
    pages: [
      { text: "tutorial.games.tents-and-trees.page1", media: "/tutorials/tents-and-trees/tent-next-to-tree.png" },
      { text: "tutorial.games.tents-and-trees.page2", media: "/tutorials/tents-and-trees/no-touching.gif" },
      { text: "tutorial.games.tents-and-trees.page3", media: "/tutorials/tents-and-trees/row-col-clues.gif" },
      { text: "tutorial.games.tents-and-trees.page4", media: "/tutorials/tents-and-trees/pro-tip.png", isTip: true },
    ]
  },
  'fog-labyrinth': {
    title: 'Fog Labyrinth',
    icon: '🌫️',
    pages: [
      { text: "tutorial.games.fog-labyrinth.page1", media: "/tutorials/fog-labyrinth/move-reveal.gif" },
      { text: "tutorial.games.fog-labyrinth.page2", media: "/tutorials/fog-labyrinth/hit-wall.gif" },
      { text: "tutorial.games.fog-labyrinth.page3", media: "/tutorials/fog-labyrinth/reach-exit.gif" },
      { text: "tutorial.games.fog-labyrinth.page4", media: ["/tutorials/fog-labyrinth/key.png", "/tutorials/fog-labyrinth/portal.png"], isTip: true },
    ]
  },
  'glyph-match': {
    title: 'Glyph Match',
    icon: '🎴',
    pages: [
      { text: "tutorial.games.glyph-match.page1", media: "/tutorials/glyph-match/step-1.png" },
      { text: "tutorial.games.glyph-match.page2", media: "/tutorials/glyph-match/step-2.gif" },
      { text: "tutorial.games.glyph-match.page3", media: "/tutorials/glyph-match/step-3.gif" },
      { text: "tutorial.games.glyph-match.page4", media: "/tutorials/glyph-match/pro-tip.png", isTip: true },
    ]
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
  const [currentPage, setCurrentPage] = useState(0)

  /* ── Mount guard (SSR-safe) ─────────────────────────────────────────────── */
  useEffect(() => {
    setMounted(true)
  }, [])

  /* ── Reset page on open ─────────────────────────────────────────────────── */
  useEffect(() => {
    if (open) {
      setCurrentPage(0)
    }
  }, [open])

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

  // Data mapping logic
  let pages: TutorialPage[] = []

  if (content.pages) {
    pages = content.pages.map(page => ({
      ...page,
      text: t(page.text as any)
    }))
  } else {
    // Legacy mapping
    const rawRules = t(`tutorial.games.${gameKey}.rules`)
    const rulesArray = Array.isArray(rawRules) ? rawRules : (content.rules || [])

    pages = rulesArray.map((rule: any, i: number) => {
      const text = typeof rule === 'string' ? rule : rule.text
      const fallbackRule = content.rules?.[i]
      const media = typeof rule === 'object' && rule?.image
        ? rule.image
        : (typeof fallbackRule === 'object' && fallbackRule?.image ? fallbackRule.image : undefined)
      return { text, media }
    })

    const rawTip = t(`tutorial.games.${gameKey}.tip`)
    const tipText = typeof rawTip === 'string' && rawTip !== `tutorial.games.${gameKey}.tip`
      ? rawTip
      : (typeof content.tip === 'string' ? content.tip : content.tip?.text)
    const tipImage = typeof content.tip === 'object' && content.tip !== null ? content.tip.image : undefined

    if (tipText) {
      pages.push({ text: tipText, media: tipImage, isTip: true })
    }
  }

  const totalPages = pages.length
  const current = pages[currentPage]

  if (!current) return null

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

        <div className="overflow-y-auto px-5 py-4 flex flex-col items-center">
          {currentPage===0 && isGridGame(gameId) && <GridExample id={gameId} />}
          {current.media && (
            <div className={`flex w-full gap-4 justify-center mb-4 ${Array.isArray(current.media) ? 'flex-row' : 'flex-col'}`}>
              {(Array.isArray(current.media) ? current.media : [current.media]).map((src, idx) => (
                <NextImage width={320} height={256} unoptimized
                  key={idx}
                  src={src}
                  alt={`Tutorial step ${currentPage + 1} - ${idx}`}
                  className="max-h-64 object-contain bg-muted/20 rounded-lg border border-border/50 shadow-sm flex-1 min-w-0"
                />
              ))}
            </div>
          )}

          {current.isTip ? (
            <div className="w-full rounded-lg border border-amber-500/20 bg-amber-500/10 px-4 py-3">
              <p className="text-xs font-medium text-amber-600 dark:text-amber-400">
                {t('tutorial.proTip')}
              </p>
              <div className="mt-1 text-sm text-foreground/80 leading-relaxed">
                <p>{current.text}</p>
              </div>
            </div>
          ) : (
            <div className="w-full flex items-start text-sm text-foreground/90 leading-relaxed">
              <span className="flex items-center justify-center w-6 h-6 rounded-full bg-foreground/10 text-foreground font-bold text-sm mr-3 shrink-0">
                {currentPage + 1}
              </span>
              <p className="flex-1 mt-0.5">{current.text}</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-border px-5 py-3">
          <button
            type="button"
            disabled={currentPage === 0}
            onClick={() => setCurrentPage(p => Math.max(0, p - 1))}
            className="
              px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground disabled:opacity-50 disabled:pointer-events-none
            "
          >
            {t('tutorial.buttons.previous')}
          </button>

          <span className="text-xs text-muted-foreground font-medium">
            {currentPage + 1} / {totalPages}
          </span>

          <button
            type="button"
            onClick={() => {
              if (currentPage === totalPages - 1) {
                onClose()
              } else {
                setCurrentPage(p => Math.min(totalPages - 1, p + 1))
              }
            }}
            className="
              rounded-lg bg-primary px-5 py-2
              text-sm font-medium text-primary-foreground
              transition-opacity hover:opacity-90
              focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60
            "
          >
            {currentPage === totalPages - 1 ? t('tutorial.buttons.start') : t('tutorial.buttons.next')}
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
