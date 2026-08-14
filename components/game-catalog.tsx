'use client'

import { GameCard } from '@/components/game-card'
import { GAMES } from '@/lib/games'

export function GameCatalog() {
  return (
    <section className="mx-auto max-w-5xl px-6 py-16">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-foreground">
            Puzzle Catalog
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {GAMES.length} logic games · pick a difficulty and dive in
          </p>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3">
        {GAMES.map((game, i) => (
          <div
            key={game.id}
            className="animate-fade-in-up h-full flex flex-col"
            style={{ animationDelay: `${i * 80}ms`, animationFillMode: 'both', opacity: 0 }}
          >
            <GameCard game={game} />
          </div>
        ))}
      </div>
    </section>
  )
}
