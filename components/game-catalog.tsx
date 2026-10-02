'use client'
import { useState } from 'react'
import Link from 'next/link'
import { Brain, Calculator, Eye, Box, Database, Zap, Ghost } from 'lucide-react'

import { GameCard } from '@/components/game-card'
import { GAMES, DIFFICULTIES, type Difficulty } from '@/lib/games'
import { useLanguage } from '@/components/language-provider'

const SPOOKY_CONFIG: Record<string, string> = {
  'light-up': 'Zombie',
  'water-sort': 'Witch',
  'tents-and-trees': 'Werewolf',
  'glyph-match': 'Trick-or-Treat',
  'queens': 'Dracula',
  'bridges': 'Mummy'
}

export function GameCatalog() {
  const { t } = useLanguage()
  const [expandedGameId, setExpandedGameId] = useState<string | null>(null)
  const [mobileDifficulty, setMobileDifficulty] = useState<Difficulty>('Medium')
  const [spookyMode, setSpookyMode] = useState(false)

  const displayedGames = spookyMode ? GAMES.filter(g => SPOOKY_CONFIG[g.id]) : GAMES;

  return (
    <section className="mx-auto max-w-5xl px-6 py-16">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-foreground">
            {t('lobby.catalogTitle')}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {t('lobby.catalogSubtitle')}
          </p>
        </div>
        <button
          onClick={() => setSpookyMode(p => !p)}
          className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm font-bold transition-all ${spookyMode ? 'bg-orange-600 text-white shadow-[0_0_15px_rgba(249,115,22,0.5)] border border-orange-400' : 'bg-muted text-muted-foreground border border-transparent hover:bg-accent'}`}
        >
          <Ghost className="size-4" />
          <span className="hidden sm:inline">{spookyMode ? 'Spooky Mode ON' : 'Spooky Mode'}</span>
        </button>
      </div>

      {/* --- MOBILE GLOBAL DIFFICULTY SELECTOR --- */}
      {!spookyMode && (
        <div className="block sm:hidden w-full mt-6 mb-4">
          <div className="flex rounded-xl bg-muted/80 p-1">
            {DIFFICULTIES.map((level) => (
              <button
                key={level}
                onClick={() => setMobileDifficulty(level)}
                className={`flex-1 rounded-lg py-1.5 text-xs font-bold transition-all ${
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
      )}

      {/* --- MOBILE APP LAUNCHER GRID --- */}
      <div className="grid grid-cols-2 gap-3 sm:hidden">
        {displayedGames.map((game, i) => {
          const Icon = game.icon
          return (
            <Link
              key={game.id}
              href={spookyMode ? `/solo/${game.id}?difficulty=Hard&mode=spooky` : `/solo/${game.id}?difficulty=${mobileDifficulty}`}
              className={`group relative flex flex-col items-center justify-center p-4 bg-card border rounded-2xl active:scale-95 transition-transform animate-fade-in-up ${spookyMode ? 'border-orange-500/50 shadow-[0_0_15px_rgba(249,115,22,0.1)]' : 'border-border'}`}
              style={{ animationDelay: `${i * 40}ms`, animationFillMode: 'both', opacity: 0 }}
            >
              {/* Cognitive Tags (Icons) */}
              {game.skills && game.skills.length > 0 && (
                <div className="absolute top-3 right-3 flex flex-row gap-1">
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
              <h3 className="text-sm font-bold text-foreground text-center line-clamp-1">{game.title}</h3>
              {spookyMode && SPOOKY_CONFIG[game.id] && (
                <span className="mt-1 text-[10px] font-bold text-orange-500">Reward: {SPOOKY_CONFIG[game.id]}</span>
              )}
            </Link>
          )
        })}
      </div>

      {/* --- DESKTOP GRID --- */}
      <div className="hidden sm:grid mt-8 grid-cols-2 md:grid-cols-3 gap-5">
        {displayedGames.map((game, i) => (
          <div
            key={game.id}
            className="animate-fade-in-up h-full flex flex-col"
            style={{ animationDelay: `${i * 80}ms`, animationFillMode: 'both', opacity: 0 }}
          >
            <GameCard 
              game={game} 
              isExpanded={expandedGameId === game.id}
              onToggle={() => setExpandedGameId(expandedGameId === game.id ? null : game.id)}
              spookyMode={spookyMode}
              rewardTag={SPOOKY_CONFIG[game.id]}
            />
          </div>
        ))}
      </div>
    </section>
  )
}
