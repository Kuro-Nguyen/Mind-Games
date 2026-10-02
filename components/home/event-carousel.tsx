'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useLanguage } from '@/components/language-provider'

export function EventCarousel() {
  const { t } = useLanguage()
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isPaused, setIsPaused] = useState(false)

  const numBanners = 3

  useEffect(() => {
    if (isPaused) return

    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % numBanners)
    }, 5000)

    return () => clearInterval(interval)
  }, [isPaused, numBanners])

  return (
    <div 
      className="relative mb-8 overflow-hidden rounded-xl h-[280px] sm:h-[132px]"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div 
        className="flex transition-transform duration-500 ease-in-out h-full"
        style={{ transform: `translateX(-${currentIndex * 100}%)` }}
      >
        {/* Banner 1: Spooky Mode */}
        <div className="w-full shrink-0 h-full relative">
          <section className="absolute inset-0 bg-gradient-to-r from-orange-600 to-purple-900 border border-orange-500/30 p-6 flex flex-col sm:flex-row items-center justify-between shadow-sm overflow-hidden group h-full">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-black/20 via-transparent to-black/60 pointer-events-none" />
            
            <div className="relative z-10 flex flex-col sm:flex-row items-center gap-4 mb-4 sm:mb-0 text-center sm:text-left flex-1">
              <div className="flex items-center justify-center w-12 h-12 rounded-full bg-orange-900/40 shrink-0 shadow-[0_0_15px_rgba(249,115,22,0.5)] border border-orange-500/50">
                <span className="text-2xl">🎃</span>
              </div>
              <div className="flex flex-col justify-center">
                <h2 className="text-2xl font-bold text-orange-50 mb-1">Spooky Mode Event</h2>
                <p className="text-purple-100/90 text-sm">Play 6 classic games with a Halloween twist and earn exclusive tags!</p>
              </div>
            </div>
            <Link className="relative z-10 inline-flex h-11 items-center justify-center rounded-lg bg-orange-600 hover:bg-orange-500 px-8 text-sm font-semibold text-white shadow-[0_0_15px_rgba(249,115,22,0.4)] transition-all hover:scale-105 shrink-0 mb-4 sm:mb-0" href="/events/halloween">
              Play Now
            </Link>
          </section>
        </div>

        {/* Banner 2: Ocean Explorer */}
        <div className="w-full shrink-0 h-full relative">
          <div className="absolute inset-0 overflow-hidden border border-slate-800 shadow-lg group">
            {/* Background Image */}
            <div 
              className="absolute inset-0 z-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-105"
              style={{ backgroundImage: "url('/wave-banner.png')" }} 
            />
            {/* Dark Overlay */}
            <div className="absolute inset-0 z-10 bg-gradient-to-r from-slate-950/90 via-slate-900/70 to-slate-900/40" />
            
            {/* Content Wrapper */}
            <div className="relative z-20 flex flex-col sm:flex-row items-center justify-between p-6 gap-6 h-full">
              <div className="flex items-center gap-4 text-center sm:text-left flex-1">
                <div className="hidden sm:flex items-center justify-center w-12 h-12 rounded-full bg-cyan-950/80 border border-cyan-500/50 shadow-[0_0_15px_rgba(34,211,238,0.3)] shrink-0">
                  <span className="text-2xl">🌊</span>
                </div>
                <div className="flex flex-col justify-center">
                  <h3 className="text-xl font-bold text-cyan-50">{t('events.ocean.title')}</h3>
                  <p className="text-sm text-cyan-200/80 mt-1">{t('events.ocean.subtitle')}</p>
                </div>
              </div>
              <Link className="whitespace-nowrap h-11 inline-flex items-center px-6 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white font-semibold transition-all shadow-[0_0_15px_rgba(8,145,178,0.5)] shrink-0 mb-4 sm:mb-0" href="/events/ocean-explorer">
                Dive In
              </Link>
            </div>
          </div>
        </div>

        {/* Banner 3: Bee Challenges */}
        <div className="w-full shrink-0 h-full relative">
          <section className="absolute inset-0 bg-gradient-to-r from-yellow-500 to-amber-600 border border-amber-400 p-6 flex flex-col sm:flex-row items-center justify-between shadow-sm overflow-hidden group h-full">
            {/* Subtle Honeycomb Pattern overlay */}
            <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle at center, #ffffff 1px, transparent 1px)', backgroundSize: '20px 20px' }}></div>
            
            <div className="relative z-10 flex flex-col sm:flex-row items-center gap-4 mb-4 sm:mb-0 text-center sm:text-left flex-1">
              <div className="flex items-center justify-center w-12 h-12 rounded-full bg-amber-800/20 shrink-0 shadow-inner border border-amber-400/30">
                <span className="text-2xl">🐝</span>
              </div>
              <div className="flex flex-col justify-center">
                <h2 className="text-2xl font-bold text-amber-50 mb-1">{t('events.bee.banner.title')}</h2>
                <p className="text-amber-100/90 text-sm">{t('events.bee.banner.description')}</p>
              </div>
            </div>
            <Link className="relative z-10 inline-flex h-11 items-center justify-center rounded-lg bg-amber-900/40 border border-amber-400/30 px-8 text-sm font-semibold text-amber-50 shadow hover:bg-amber-900/60 transition-all hover:scale-105 shrink-0 mb-4 sm:mb-0" href="/events/bee-challenges">
              {t('events.bee.banner.button')}
            </Link>
          </section>
        </div>
      </div>

      {/* Navigation Dots */}
      <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-2 z-30">
        {[0, 1, 2].map((idx) => (
          <button
            key={idx}
            onClick={() => setCurrentIndex(idx)}
            className={`w-2 h-2 rounded-full transition-all ${
              currentIndex === idx 
                ? 'bg-white scale-125 shadow-[0_0_8px_rgba(255,255,255,0.8)]' 
                : 'bg-white/40 hover:bg-white/60'
            }`}
            aria-label={`Go to slide ${idx + 1}`}
          />
        ))}
      </div>
    </div>
  )
}
