'use client'

import { SiteNavbar } from '@/components/site-navbar'
import { GameModes } from '@/components/game-modes'
import { GameCatalog } from '@/components/game-catalog'
import { EventCarousel } from '@/components/home/event-carousel'
import Link from 'next/link'
import { useLanguage } from '@/components/language-provider'

export default function HomePage() {
  const { t } = useLanguage()

  return (
    <main className="min-h-screen bg-background">
      <SiteNavbar />
      <div className="mx-auto max-w-5xl px-6 pt-6">
        <EventCarousel />
      </div>
      <GameModes />
      <GameCatalog />
      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-2 px-6 py-8 text-xs text-muted-foreground sm:flex-row">
          <p>Mind Games — a distraction-free arena for logic.</p>
          <p className="font-mono text-[10px]">Focus mode · v1.0</p>
        </div>
      </footer>
    </main>
  )
}
