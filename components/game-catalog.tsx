'use client'
import { useState } from 'react'
import Link from 'next/link'
import { Brain, Calculator, Eye, Box, Database, Zap } from 'lucide-react'

import { GameCard } from '@/components/game-card'
import { GAMES, DIFFICULTIES, type Difficulty } from '@/lib/games'
import { useLanguage } from '@/components/language-provider'

export function GameCatalog() {
  const { t } = useLanguage()
  const [mobileDifficulty, setMobileDifficulty] = useState<Difficulty>('Medium')

  return (
    <section className="mx-auto max-w-5xl px-6 py-16">
      <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-foreground">
        {t('lobby.catalogTitle')}
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">
        {t('lobby.catalogSubtitle')}
      </p>

      {/* --- MOBILE GLOBAL DIFFICULTY SELECTOR --- */}
      <div className="block sm:hidden w-full mt-6 mb-4">
        <div className="flex rounded-xl bg-muted/80 p-1">
          {DIFFICULTIES.map((level) => (
            <button
              key={level}
              aria-pressed={mobileDifficulty === level}
              onClick={() => setMobileDifficulty(level)}
              className={`flex-1 rounded-lg min-h-10 text-sm font-semibold transition-colors ${
                mobileDifficulty === level
                  ? 'bg-background text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {t(`lobby.difficulty.${level.toLowerCase()}` as any)}
            </button>
          ))}
        </div>
      </div>

      {/* --- MOBILE APP LAUNCHER GRID --- */}
      <div className="grid grid-cols-2 gap-3 sm:hidden">
        {GAMES.map((game) => {
          const Icon = game.icon
          return (
            <Link
              key={game.id}
              href={`/solo/${game.id}?difficulty=${mobileDifficulty}`}
              className="group relative flex flex-col items-center justify-center px-2 pt-7 pb-4 bg-card border border-border rounded-2xl motion-safe:active:scale-95 transition-transform focus-visible:ring-2 focus-visible:ring-foreground/60"
            >
              {/* Cognitive Tags (Icons) */}
              {game.skills && game.skills.length > 0 && (
                <div className="absolute top-2 right-2 flex flex-row gap-1">
                  {game.skills.slice(0, 3).map((skill) => {
                    const SkillIcon = skill === 'logic' ? Brain :
                                      skill === 'math' ? Calculator :
                                      skill === 'spatial' ? Box :
                                      skill === 'observation' ? Eye :
                                      skill === 'speed' ? Zap :
                                      Database;
                    
                    const color = skill === 'logic' ? 'text-blue-500' :
                                  skill === 'math' ? 'text-purple-500' :
                                  skill === 'spatial' ? 'text-amber-500' :
                                  skill === 'observation' ? 'text-emerald-500' :
                                  skill === 'speed' ? 'text-rose-500' :
                                  'text-indigo-500';
                                  
                    return <SkillIcon key={skill} className={`w-3.5 h-3.5 ${color}`} />
                  })}
                </div>
              )}
              
              <div className="flex size-14 items-center justify-center rounded-2xl bg-muted text-foreground transition-colors group-hover:bg-accent mb-3">
                <Icon className="size-7" />
              </div>
              <h3 className="text-sm font-bold text-foreground text-center leading-tight">{game.title}</h3>
            </Link>
          )
        })}
      </div>

      {/* --- DESKTOP GRID --- */}
      <div className="hidden sm:grid mt-8 grid-cols-2 lg:grid-cols-3 gap-5">
        {GAMES.map((game) => (
          <GameCard key={game.id} game={game} />
        ))}
      </div>
    </section>
  )
}
