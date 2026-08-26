'use client'

import { SiteNavbar } from '@/components/site-navbar'
import { GameModes } from '@/components/game-modes'
import { GameCatalog } from '@/components/game-catalog'
import Link from 'next/link'
import { useLanguage } from '@/components/language-provider'

export default function HomePage() {
  const { t } = useLanguage()

  return (
    <main className="min-h-screen bg-background">
      <SiteNavbar />
      <div className="mx-auto max-w-5xl px-6 pt-6">
        <section className="bg-gradient-to-r from-amber-100 to-orange-100 border border-amber-200 rounded-xl p-6 mb-8 flex flex-col sm:flex-row items-center justify-between shadow-sm">
          <div className="mb-4 sm:mb-0 text-center sm:text-left">
            <h2 className="text-2xl font-bold text-amber-900 mb-1">{t('event.midAutumn.bannerTitle')}</h2>
            <p className="text-amber-800/80">{t('event.midAutumn.bannerDesc')}</p>
          </div>
          <Link className="inline-flex h-11 items-center justify-center rounded-lg bg-amber-600 px-8 text-sm font-semibold text-white shadow hover:bg-amber-700 transition-colors" href="/event/mid-autumn">
            {t('event.midAutumn.playNow')}
          </Link>
        </section>

        <div className="mb-8 mt-4 flex flex-col items-center justify-between gap-4 rounded-xl border border-cyan-800/50 bg-[#0a192f] p-6 shadow-[0_0_20px_rgba(6,182,212,0.1)] sm:flex-row relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-cyan-950/20 to-transparent"></div>
          
          <div className="relative flex items-center gap-4">
            <div className="flex size-10 items-center justify-center rounded-full bg-cyan-900/50 text-xl">
              🌊
            </div>
            <div>
              <h2 className="text-lg font-bold tracking-tight text-cyan-50">{t('events.ocean.title') || 'Event: Ocean Explorer'}</h2>
              <p className="text-sm text-cyan-300/80">{t('events.ocean.subtitle') || 'Dive into the abyss and claim the Leviathan tag!'}</p>
            </div>
          </div>
          
          <Link className="relative whitespace-nowrap rounded-md bg-cyan-600 px-6 py-2.5 text-sm font-semibold text-white transition-all hover:bg-cyan-500 hover:shadow-[0_0_15px_rgba(34,211,238,0.6)]" href="/events/ocean-explorer">
            Dive In
          </Link>
        </div>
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
