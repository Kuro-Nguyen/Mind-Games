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

        <div className="relative overflow-hidden rounded-xl border border-slate-800 shadow-lg group mb-8 mt-4">
          {/* Background Image */}
          <div 
            className="absolute inset-0 z-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-105"
            style={{ backgroundImage: "url('/wave-banner.png')" }} 
          />

          {/* Dark Overlay for text readability (gradient from dark left to slightly transparent right) */}
          <div className="absolute inset-0 z-10 bg-gradient-to-r from-slate-950/90 via-slate-900/70 to-slate-900/40" />

          {/* Content Wrapper (Must have z-20 to sit above background and overlay) */}
          <div className="relative z-20 flex flex-col sm:flex-row items-center justify-between p-6 gap-6">

            {/* Left side: Icon and Text */}
            <div className="flex items-center gap-4 text-center sm:text-left">
              {/* Ocean Icon Container */}
              <div className="hidden sm:flex items-center justify-center w-12 h-12 rounded-full bg-cyan-950/80 border border-cyan-500/50 shadow-[0_0_15px_rgba(34,211,238,0.3)] shrink-0">
                <span className="text-2xl">🌊</span>
              </div>

              <div>
                <h3 className="text-xl font-bold text-cyan-50">{t('events.ocean.title')}</h3>
                <p className="text-sm text-cyan-200/80 mt-1">{t('events.ocean.subtitle')}</p>
              </div>
            </div>

            {/* Right side: Button */}
            <Link className="whitespace-nowrap px-6 py-2.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white font-semibold transition-all shadow-[0_0_15px_rgba(8,145,178,0.5)]" href="/events/ocean-explorer">
              Dive In
            </Link>
          </div>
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
