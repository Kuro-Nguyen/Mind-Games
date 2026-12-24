'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Brain, Calculator, Eye, Box, Database, Zap } from 'lucide-react'
import {
  DIFFICULTIES,
  type Difficulty,
  type Game,
} from '@/lib/games'
import { useLanguage } from '@/components/language-provider'

// ── Inline SVG Icons ──────────────────────────────────────────────────────────
function IconPlay({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M6 4.5l14 7.5-14 7.5V4.5Z" />
    </svg>
  )
}

const SKILL_COLORS: Record<string, string> = {
  logic: 'bg-blue-500/10 text-blue-600 dark:text-blue-400',
  math: 'bg-purple-500/10 text-purple-600 dark:text-purple-400',
  spatial: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
  observation: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
  speed: 'bg-rose-500/10 text-rose-600 dark:text-rose-400',
  memory: 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400',
}

// ── Component ─────────────────────────────────────────────────────────────────
export function GameCard({ game }: { game: Game }) {
  const { t } = useLanguage()
  const [difficulty, setDifficulty] = useState<Difficulty>('Medium')
  const Icon = game.icon

  return (
    <article className="group flex h-full flex-col rounded-xl border border-border bg-card p-5 sm:p-6 subtle-hover-card">
      <div className="flex items-start justify-between">
        <span
          className="flex size-10 items-center justify-center rounded-md bg-muted text-foreground transition-colors group-hover:bg-accent"
        >
          <Icon className="size-5" />
        </span>
      </div>

      <h3 className="mt-5 text-xl md:text-2xl font-bold text-foreground">{game.title}</h3>
      <p className="mt-2 text-sm md:text-base leading-relaxed text-muted-foreground flex-grow">{t(`lobby.games.${game.id}` as any)}</p>

      {/* Skill tags */}
      <div className="mt-3 flex flex-wrap items-center gap-2">
        {game.skills?.map((skill) => {
          const colorClass = SKILL_COLORS[skill] || 'bg-muted text-muted-foreground'
          // If translation is missing, it usually returns the key, but we ensure it works
          const label = t(`skills.${skill}` as any)
          const displayText = label.startsWith('skills.') ? skill : label
          
          const SkillIcon = skill === 'logic' ? Brain :
                            skill === 'math' ? Calculator :
                            skill === 'spatial' ? Box :
                            skill === 'observation' ? Eye :
                            skill === 'speed' ? Zap :
                            Database;
          
          return (
            <span 
              key={skill} 
              className={`inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${colorClass}`}
            >
              <SkillIcon className="size-3" />
              {displayText}
            </span>
          )
        })}
      </div>

      {/* Difficulty pills */}
      <div className="mt-5 grid grid-cols-4 gap-1 rounded-lg bg-muted p-1" role="group" aria-label={t("game.difficulty")}>
        {DIFFICULTIES.map((level) => {
          const active = level === difficulty
          return (
            <button
              key={level}
              type="button"
              aria-pressed={active}
              onClick={() => setDifficulty(level)}
              className={`min-h-9 rounded-md text-xs font-medium transition-colors ${
                active
                  ? 'bg-card text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {t(`lobby.difficulty.${level.toLowerCase()}` as any)}
            </button>
          )
        })}
      </div>

      <Link
        href={`/solo/${game.id}?difficulty=${difficulty}`}
        aria-label={`${t("game.play")} ${game.title} · ${t(`lobby.difficulty.${difficulty.toLowerCase()}`)}`}
        className="mt-3 inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-primary text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-85 focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2"
      >
        <IconPlay className="size-3.5" />
        {t('game.play')}
      </Link>
    </article>
  )
}
