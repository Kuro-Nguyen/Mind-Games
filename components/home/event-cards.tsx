'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { ArrowRight, Pause, Play, TreePine } from 'lucide-react'
import { totalBasic } from '@/lib/christmas/progress'
import { campaigns, type Campaign } from '@/components/events/campaigns'
import { useLanguage } from '@/components/language-provider'
import '@/components/events/event-art.css'

export function EventCards() {
  const { t, locale } = useLanguage()
  const vi = locale === 'vi'
  const slides = [
    {
      id: 'christmas', url: '/events/christmas', total: totalBasic, Icon: TreePine,
      title: vi ? 'Đêm Giáng sinh' : 'Christmas Eve',
      description: vi ? 'Mở đường cho xe tuần lộc và đưa quà xuống từng ống khói.' :
        'Clear the ice for the sleigh and roll each gift into its chimney.',
    },
    ...(Object.keys(campaigns) as Campaign[]).map(id => {
      const event = campaigns[id]
      return { ...event, id, title: t(event.title), description: t(event.description) }
    }),
  ]
  const count = slides.length
  const viewport = useRef<HTMLDivElement>(null)
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const [touching, setTouching] = useState(false)

  function show(n: number) {
    const row = viewport.current
    if (row) row.scrollTo({ left: row.clientWidth * n })
  }

  useEffect(() => {
    if (paused || hovered || focused || touching) return
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const timer = window.setInterval(() => {
      if (!document.hidden && !motion.matches) show((index + 1) % count)
    }, 5000)
    return () => window.clearInterval(timer)
  }, [count, index, paused, hovered, focused, touching])

  return (
    <section className="event-cards" aria-label={t('events.ui.events')}
      onPointerEnter={e => { if (e.pointerType === 'mouse') setHovered(true) }}
      onPointerLeave={() => setHovered(false)}
      onTouchStart={() => setTouching(true)} onTouchEnd={() => setTouching(false)} onTouchCancel={() => setTouching(false)}
      onFocus={e => setFocused(e.target.matches(':focus-visible'))}
      onBlur={() => setFocused(false)}
      onKeyDown={e => {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
        e.preventDefault()
        const next = (index + (e.key === 'ArrowRight' ? 1 : -1) + count) % count
        show(next)
        e.currentTarget.querySelectorAll<HTMLButtonElement>('.event-dot')[next].focus({ preventScroll: true })
      }}>
      <div className="event-slides" ref={viewport} onScroll={e => {
        const { scrollLeft, clientWidth } = e.currentTarget
        if (clientWidth) setIndex(Math.max(0, Math.min(count - 1, Math.round(scrollLeft / clientWidth))))
      }}>
        {slides.map(({ id, url, total, Icon, title, description }, i) => (
          <Link key={id} href={url} className="event-cover" data-campaign={id} inert={index !== i}>
            <span className="event-kicker"><Icon size={16}/>{t('events.ui.events')} · {total} {t('events.ui.levels')}</span>
            <h2>{title}</h2>
            <p>{description}</p>
            <span className="event-open">{t('events.ui.seeMap')} <ArrowRight size={16}/></span>
          </Link>
        ))}
      </div>
      <div className="event-controls">
        {slides.map(({ id, title }, i) => (
          <button type="button" className="event-dot" key={id} aria-label={title}
            aria-current={index === i} onClick={() => show(i)}><span/></button>
        ))}
        <button type="button" className="event-rotate" onClick={() => setPaused(!paused)}
          aria-label={paused ? vi ? 'Tiếp tục chuyển sự kiện' : 'Resume slideshow'
            : vi ? 'Tạm dừng chuyển sự kiện' : 'Pause slideshow'}>
          {paused ? <Play size={13} fill="currentColor"/> : <Pause size={13} fill="currentColor"/>}
        </button>
      </div>
    </section>
  )
}
