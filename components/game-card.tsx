'use client'

import { useState } from 'react'
import Link from 'next/link'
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
export function GameCard({ game, isExpanded, onToggle }: { game: Game, isExpanded?: boolean, onToggle?: () => void }) {
  const { t } = useLanguage()
  const [difficulty, setDifficulty] = useState<Difficulty>('Medium')
  const Icon = game.icon

  return (
    <>
      {/* --- DESKTOP LAYOUT (Preserved exactly, just hidden on mobile) --- */}
      <article
        onClick={onToggle}
        className={`hidden sm:flex group relative flex-col h-full flex-grow overflow-hidden rounded-lg border border-border bg-card p-6 md:p-8 subtle-hover-card ${onToggle ? 'cursor-pointer md:cursor-default' : ''}`}
      >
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
            
            return (
              <span 
                key={skill} 
                className={`inline-flex items-center rounded-md px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${colorClass}`}
              >
                {displayText}
              </span>
            )
          })}
        </div>

        {/* Difficulty pills */}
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

        {/* Play Now — revealed on hover/focus (desktop) or tap (mobile) */}
        <div className={`overflow-hidden transition-all duration-300 ${
          isExpanded ? 'mt-4 max-h-16 opacity-100' : 'mt-0 max-h-0 opacity-0'
        } md:mt-4 md:max-h-0 md:opacity-0 md:group-focus-within:mt-4 md:group-focus-within:max-h-16 md:group-focus-within:opacity-100 md:group-hover:mt-4 md:group-hover:max-h-16 md:group-hover:opacity-100`}>
          <Link
            href={`/solo/${game.id}?difficulty=${difficulty}`}
            onClick={(e) => e.stopPropagation()}
            className="inline-flex w-full items-center justify-center gap-2 rounded bg-primary py-2 text-xs font-semibold text-primary-foreground subtle-active-button hover:opacity-90 transition-opacity"
          >
            <IconPlay className="size-3" />
            Play {t(`lobby.difficulty.${difficulty.toLowerCase()}` as any)}
          </Link>
        </div>
      </article>

      {/* --- MOBILE COMPACT LAYOUT --- */}
      <article
        onClick={onToggle}
        className={`sm:hidden flex flex-row items-center p-3 gap-3 border border-border rounded-lg bg-card ${onToggle ? 'cursor-pointer' : ''}`}
      >
        {/* Left: Icon */}
        <span className="flex-shrink-0 flex size-10 items-center justify-center rounded-md bg-muted text-foreground">
          <Icon className="size-5" />
        </span>

        {/* Middle: Title & Tags */}
        <div className="flex-1 min-w-0 flex flex-col justify-center">
          <h3 className="text-base font-bold text-foreground truncate">{game.title}</h3>
          <div className="mt-1 flex flex-wrap items-center gap-1.5">
            {game.skills?.map((skill) => {
              const colorClass = SKILL_COLORS[skill] || 'bg-muted text-muted-foreground'
              const label = t(`skills.${skill}` as any)
              const displayText = label.startsWith('skills.') ? skill : label
              return (
                <span 
                  key={skill} 
                  className={`inline-flex items-center rounded-md px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${colorClass}`}
                >
                  {displayText}
                </span>
              )
            })}
          </div>
        </div>

        {/* Right: Difficulty Dropdown + Play */}
        <div className="flex-shrink-0 flex items-center gap-2">
          <select 
            value={difficulty} 
            onChange={(e) => {
               e.stopPropagation()
               setDifficulty(e.target.value as Difficulty)
            }}
            onClick={(e) => e.stopPropagation()}
            className="bg-transparent border border-border rounded text-xs py-1 pl-2 pr-5 appearance-none outline-none focus:ring-1 focus:ring-primary"
            style={{ 
              backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke-width='1.5' stroke='currentColor'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' d='M8.25 15 12 18.75 15.75 15m-7.5-6L12 5.25 15.75 9' /%3E%3C/svg%3E")`, 
              backgroundPosition: 'right 2px center', 
              backgroundRepeat: 'no-repeat', 
              backgroundSize: '12px' 
            }}
          >
            {DIFFICULTIES.map(level => (
              <option key={level} value={level} className="bg-background text-foreground">
                {t(`lobby.difficulty.${level.toLowerCase()}` as any)}
              </option>
            ))}
          </select>
          <Link
            href={`/solo/${game.id}?difficulty=${difficulty}`}
            onClick={(e) => e.stopPropagation()}
            className="flex size-8 items-center justify-center rounded bg-primary text-primary-foreground hover:opacity-90 transition-opacity"
            aria-label={`Play ${game.title}`}
          >
            <IconPlay className="size-4" />
          </Link>
        </div>
      </article>
    </>
  )
}
