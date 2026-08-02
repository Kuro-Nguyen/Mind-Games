import { SiteNavbar } from '@/components/site-navbar'
import { GameModes } from '@/components/game-modes'
import { GameCatalog } from '@/components/game-catalog'

export default function HomePage() {
  return (
    <main className="min-h-screen bg-background">
      <SiteNavbar />
      <GameModes />
      <GameCatalog />
      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-6 py-8 text-sm text-muted-foreground sm:flex-row">
          <p>Mind Games — a distraction-free arena for logic.</p>
          <p className="font-mono text-xs">Focus mode · v1.0</p>
        </div>
      </footer>
    </main>
  )
}
