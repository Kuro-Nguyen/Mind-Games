'use client'

import { useState, type ReactNode } from 'react'
import Link from 'next/link'
import { ArrowLeft, ArrowRight, CircleHelp, Trophy, X } from 'lucide-react'
import { useLanguage } from '@/components/language-provider'
import { Dialog, DialogClose, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { useResultReveal } from '@/hooks/useResultReveal'
import { PlayerTag } from '@/components/ui/player-tag'
import { campaigns, type Campaign } from './campaigns'

function EventGuide({ id, close }: { id: Campaign, close: () => void }) {
  const { t } = useLanguage()
  const ocean = id === 'ocean'
  return (
    <Dialog open onOpenChange={open => { if (!open) close() }}>
      <DialogContent data-campaign={id} className="event-modal" showCloseButton={false}>
        <DialogClose className="event-close" aria-label={t('events.ui.close')}><X size={18} /></DialogClose>
        <DialogTitle>{t('events.ui.how')}</DialogTitle>
        <div className="event-example" aria-hidden>
          {ocean ? (
            <div className="port-example">
              <i><OceanFish /></i><i/><i/><i/><i><b>5</b></i>
            </div>
          ) : (
            <svg width="165" viewBox="0 -45 180 100" stroke="#b78340" strokeLinejoin="round">
              <path fill="#ffefc2" d="M37 4 64-40H118L145 4Z"/>
              <path fill="#ffd673" d="M64-40 91 4 118-40Z"/>
              <path fill="#ffefc2" d="M10 48 37 4H145L172 48Z"/>
              <path fill="#ffd673" d="M37 4 64 48 91 4 118 48 145 4"/>
              <path fill="#fffaf0" d="M64 48 91 4 118 48Z"/>
              <path fill="none" stroke="#985527" strokeLinecap="round" strokeWidth="4" d="M37 33 64 18V-10L91-25 118-10V18L145 33" />
              <circle cx="37" cy="33" r="7" stroke="#fff" fill="#13805e"/>
              <circle cx="145" cy="33" r="7" stroke="#fff" fill="#c53b35"/>
              <text x="91" y="40" fill="#4d300e" fontSize="17" fontWeight="700" stroke="none" textAnchor="middle">2</text>
            </svg>
          )}
        </div>
        <ol>
          {(ocean ? [1, 2, 3] : [1, 2, 3, 4]).map(n => (
            <li key={n}>
              <b>{n}</b>
              {t(ocean ? `events.ocean.tutorial.step${n}.desc` : `events.bee.tutorial.rule${n}`)}
            </li>
          ))}
        </ol>
        <DialogClose className="event-action">{t('events.ui.ready')}</DialogClose>
      </DialogContent>
    </Dialog>
  )
}

export function OceanFish() {
  return (
    <svg aria-hidden viewBox="0 0 44 36" fill="currentColor">
      <path d="M12 15Q6 9 2 9Q5 18 2 27Q8 26 12 21Q29 39 43 18Q29-3 12 15"/>
      <path d="M22 11L17 4Q26 3 31 10M23 25L20 32Q28 32 32 26"/>
      <circle cx="34" cy="16" r="2.3" fill="#08304a"/>
      <path d="M27 10Q22 18 27 26" fill="none" stroke="#08304a" strokeOpacity=".42" strokeWidth="2"/>
    </svg>
  )
}

type ShellProps = { id: Campaign, children: ReactNode, level?: number, endless?: boolean }

export function EventShell({ id, children, level, endless }: ShellProps) {
  const { t } = useLanguage()
  const [guide, setGuide] = useState(false)
  const { title, url, unit, total, Icon } = campaigns[id]
  const inGame = level !== undefined
  return (
    <main className={inGame ? 'event-page in-game' : 'event-page'} data-campaign={id}>
      <div className="event-wrap">
        <header className="event-bar">
          <Link href={inGame ? url : '/'}><ArrowLeft size={18} />{t(inGame ? 'events.ui.map' : 'profile.backToHome')}</Link>
          {inGame && (
            <div className="event-level">
              <span><Icon size={15} />{t(title)}</span>
              <h1>{t(endless ? 'events.ui.endless' : unit)} {level}{!endless && <small> / {total}</small>}</h1>
            </div>
          )}
          <button onClick={() => setGuide(true)} aria-label={t('events.ui.how')}>
            <CircleHelp size={18} /><span>{t('events.ui.how')}</span>
          </button>
        </header>
        {children}
      </div>
      {guide && <EventGuide id={id} close={() => setGuide(false)} />}
    </main>
  )
}

interface ResultProps {
  id: Campaign
  level: number
  reward?: string | null
  replay: () => void
  next: () => void
}

export function EventResult({ id, level, reward, replay, next }: ResultProps) {
  const { t } = useLanguage()
  const { total, url } = campaigns[id]
  const last = level === total
  // Triangle Maze already leaves the completed path onscreen for 500 ms.
  const reveal = useResultReveal(true, id === 'bee' ? 550 : 1050)
  if (!reveal) return null
  return (
    <Dialog open onOpenChange={open => { if (!open) replay() }}>
      <DialogContent data-campaign={id} className="event-modal event-result" showCloseButton={false}>
        <Trophy size={38} />
        <DialogTitle>{t(last && id === 'bee' ? 'events.bee.map.hiveConquered' : 'events.ui.cleared')}</DialogTitle>
        <p>{t(last && id === 'bee' ? 'events.bee.map.mastered' : `events.ui.${id}Win`)}</p>
        {reward && <div className="event-earned"><span>{t('events.ui.earned')}</span><PlayerTag tagId={reward} /></div>}
        <button className="event-action" onClick={next}>
          {t(last ? 'events.ui.seeMap' : 'events.bee.event.nextLevel')} <ArrowRight size={17} />
        </button>
        <div className="event-result-links">
          <button onClick={replay}>{t('events.ui.again')}</button>
          {!last && <Link href={url}>{t('events.ui.seeMap')}</Link>}
        </div>
      </DialogContent>
    </Dialog>
  )
}
