'use client'

import { useState } from 'react'
import { Play } from 'lucide-react'
import Link from 'next/link'
import {
  DIFFICULTIES,
  type Difficulty,
  type Game,
  ACCENT_TEXT,
  ACCENT_BG_SOFT,
  ACCENT_RING,
  ACCENT_GLOW,
} from '@/lib/games'

export function GameCard({ game }: { game: Game }) {
  const [difficulty, setDifficulty] = useState<Difficulty>('Medium')
  const Icon = game.icon

  return (
    <article
      className={`group relative flex flex-col overflow-hidden rounded-2xl border border-border bg-card p-5 transition-all duration-300 hover:-translate-y-1 ${ACCENT_RING[game.accent]} ${ACCENT_GLOW[game.accent]}`}
    >
      <div className="flex items-start justify-between">
        <span
          className={`flex size-14 items-center justify-center rounded-xl transition-transform duration-300 group-hover:scale-110 ${ACCENT_BG_SOFT[game.accent]} ${ACCENT_TEXT[game.accent]}`}
        >
          <Icon className="size-8" />
        </span>
      </div>

      <h3 className="mt-4 text-lg font-semibold text-foreground">{game.title}</h3>
      <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{game.tagline}</p>

      {/* Difficulty pills */}
      <div className="mt-4 flex flex-wrap gap-1.5" role="group" aria-label="Select difficulty">
        {DIFFICULTIES.map((level) => {
          const active = level === difficulty
          return (
            <button
              key={level}
              type="button"
              aria-pressed={active}
              onClick={() => setDifficulty(level)}
              className={`rounded-full border px-2.5 py-1 text-xs font-medium transition-all duration-200 ${
                active
                  ? `border-transparent ${ACCENT_BG_SOFT[game.accent]} ${ACCENT_TEXT[game.accent]}`
                  : 'border-border text-muted-foreground hover:border-foreground/30 hover:text-foreground'
              }`}
            >
              {level}
            </button>
          )
        })}
      </div>

      {/* Play Now — revealed on hover/focus */}
      <div className="mt-4 max-h-0 overflow-hidden opacity-0 transition-all duration-300 group-focus-within:mt-4 group-focus-within:max-h-16 group-focus-within:opacity-100 group-hover:mt-4 group-hover:max-h-16 group-hover:opacity-100">
        <Link
          href={`/solo/${game.id}?difficulty=${difficulty}`}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-2.5 text-sm font-semibold text-primary-foreground transition-all duration-300 hover:brightness-110 active:translate-y-px"
        >
          <Play className="size-4 fill-current" />
          Play {difficulty}
        </Link>
      </div>
    </article>
  )
}
