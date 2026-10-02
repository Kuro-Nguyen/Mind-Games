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
export function GameCard({ game, isExpanded, onToggle, spookyMode, rewardTag }: { game: Game, isExpanded?: boolean, onToggle?: () => void, spookyMode?: boolean, rewardTag?: string }) {
  const { t } = useLanguage()
  const [difficulty, setDifficulty] = useState<Difficulty>('Medium')
  const Icon = game.icon

  return (
    <article
      onClick={onToggle}
      className={`group relative flex flex-col h-full flex-grow overflow-hidden rounded-lg border border-border bg-card p-6 md:p-8 subtle-hover-card ${onToggle ? 'cursor-pointer md:cursor-default' : ''}`}
    >
      <div className="flex items-start justify-between">
        <span
          className="flex size-10 items-center justify-center rounded-md bg-muted text-foreground transition-colors group-hover:bg-accent"
        >
          <Icon className="size-5" />
        </span>
        {spookyMode && rewardTag && (
          <div className="rounded-full border border-orange-500/20 bg-orange-500/10 px-3 py-1 text-xs font-bold text-orange-500">
            Reward: {rewardTag}
          </div>
        )}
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
      {!spookyMode && (
        <div className="mt-4 flex flex-wrap gap-1.5" role="group" aria-label="Select difficulty">
          {DIFFICULTIES.map((level) => {
            const active = level === difficulty
            return (
              <button
                key={level}
                type="button"
                aria-pressed={active}
                onClick={(e) => {
                  e.stopPropagation()
                  setDifficulty(level)
                }}
                className={`rounded border px-2 py-0.5 text-[10px] font-medium transition-colors subtle-active-button ${
                  active
                    ? 'border-transparent bg-foreground text-background'
                    : 'border-border text-muted-foreground hover:border-foreground/30 hover:text-foreground'
                }`}
              >
                {t(`lobby.difficulty.${level.toLowerCase()}` as any)}
              </button>
            )
          })}
        </div>
      )}

      {/* Play Now — revealed on hover/focus (desktop) or tap (mobile) */}
      <div className={`overflow-hidden transition-all duration-300 ${
        isExpanded ? 'mt-4 max-h-16 opacity-100' : 'mt-0 max-h-0 opacity-0'
      } md:mt-4 md:max-h-0 md:opacity-0 md:group-focus-within:mt-4 md:group-focus-within:max-h-16 md:group-focus-within:opacity-100 md:group-hover:mt-4 md:group-hover:max-h-16 md:group-hover:opacity-100`}>
        <Link
          href={spookyMode ? `/solo/${game.id}?difficulty=Hard&mode=spooky` : `/solo/${game.id}?difficulty=${difficulty}`}
          onClick={(e) => e.stopPropagation()}
          className={`inline-flex w-full items-center justify-center gap-2 rounded py-2 text-xs font-semibold subtle-active-button hover:opacity-90 transition-opacity ${spookyMode ? 'bg-orange-600 hover:bg-orange-500 text-white' : 'bg-primary text-primary-foreground'}`}
        >
          <IconPlay className="size-3" />
          {spookyMode ? 'Play Spooky Mode' : `Play ${t(`lobby.difficulty.${difficulty.toLowerCase()}` as any)}`}
        </Link>
      </div>
    </article>
  )
}
