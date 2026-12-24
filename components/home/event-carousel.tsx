'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useLanguage } from '@/components/language-provider'

export function EventCarousel() {
  const { t } = useLanguage()
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isPaused, setIsPaused] = useState(false)

  const numBanners = 2

  useEffect(() => {
    if (isPaused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % numBanners)
    }, 5000)

    return () => clearInterval(interval)
  }, [isPaused, numBanners])

  return (
    <div 
      className="relative mb-8 overflow-hidden rounded-xl h-[280px] sm:h-[164px] lg:h-[144px]"
      onFocus={() => setIsPaused(true)}
      onBlur={() => setIsPaused(false)}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div 
        className="flex motion-safe:transition-transform duration-500 ease-in-out h-full"
        style={{ transform: `translateX(-${currentIndex * 100}%)` }}
      >
        {/* Ocean Explorer */}
        <div inert={currentIndex !== 0} className="w-full shrink-0 h-full relative">
          <div className="absolute inset-0 overflow-hidden border border-slate-800 shadow-lg group">
            {/* Background Image */}
            <div 
              className="absolute inset-0 z-0 bg-cover bg-center transition-transform duration-700 motion-safe:group-hover:scale-105"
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
              <Link className="whitespace-nowrap h-11 inline-flex items-center px-6 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white font-semibold transition-colors shadow-[0_0_15px_rgba(8,145,178,0.5)] shrink-0 mb-4 sm:mb-0" href="/events/ocean-explorer">
                {t('events.ocean.tutorial.button')}
              </Link>
            </div>
          </div>
        </div>

        {/* Bee Challenges */}
        <div inert={currentIndex !== 1} className="w-full shrink-0 h-full relative">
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
            <Link className="relative z-10 inline-flex h-11 items-center justify-center rounded-lg bg-amber-900/40 border border-amber-400/30 px-8 text-sm font-semibold text-amber-50 shadow hover:bg-amber-900/60 transition-colors shrink-0 mb-4 sm:mb-0" href="/events/bee-challenges">
              {t('events.bee.banner.button')}
            </Link>
          </section>
        </div>
      </div>

      {/* Navigation Dots */}
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 flex z-30">
        {Array.from({ length: numBanners }, (_, idx) => (
          <button
            key={idx}
            onClick={() => setCurrentIndex(idx)}
            className="grid size-7 place-items-center rounded-full focus-visible:outline-white"
            aria-current={currentIndex === idx}
            aria-label={idx === 0 ? t('events.ocean.title') : t('events.bee.banner.title')}
          >
            <span className={currentIndex === idx ? 'h-2 w-4 rounded-full bg-white' : 'size-2 rounded-full bg-white/50'} />
          </button>
        ))}
      </div>
    </div>
  )
}
