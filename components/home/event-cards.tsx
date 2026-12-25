'use client'

import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { campaigns, type Campaign } from '@/components/events/campaigns'
import { useLanguage } from '@/components/language-provider'
import '@/components/events/event-art.css'

export function EventCards() {
  const { t } = useLanguage()
  return (
    <section className="event-cards" aria-label={t('events.ui.events')}>
      {(Object.keys(campaigns) as Campaign[]).map(id => {
        const { url, total, Icon, title } = campaigns[id]
        return (
          <Link key={id} href={url} className="event-cover" data-campaign={id}>
            <span className="event-kicker"><Icon size={16} />{t('events.ui.events')} · {total} {t('events.ui.levels')}</span>
            <h2>{t(title)}</h2>
            <span className="event-open">{t('events.ui.seeMap')} <ArrowRight size={16} /></span>
          </Link>
        )
      })}
    </section>
  )
}
