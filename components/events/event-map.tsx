'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { doc, onSnapshot } from 'firebase/firestore'
import { ArrowRight, Check, Infinity, LockKeyhole, Map, Play, Trophy } from 'lucide-react'
import { useAuth } from '@/components/auth-provider'
import { AuthModal } from '@/components/auth-modal'
import { useLanguage } from '@/components/language-provider'
import { PlayerTag } from '@/components/ui/player-tag'
import { firestore } from '@/lib/firebase'
import type { UserStats } from '@/lib/services/user-stats'
import { campaigns, type Campaign } from './campaigns'
import { EventShell } from './event-shell'

export function EventMap({ id }: { id: Campaign }) {
  const { user, isLoading } = useAuth()
  const [record, setRecord] = useState<{ uid: string, data?: UserStats, error?: boolean }>()
  const [attempt, setAttempt] = useState(0)
  const [authOpen, setAuthOpen] = useState(false)
  const uid = user?.uid
  useEffect(() => {
    if (!uid) {
      setRecord(undefined)
      return
    }
    return onSnapshot(doc(firestore, 'users', uid),
      snap => setRecord({ uid, data: snap.data() as UserStats | undefined }),
      () => setRecord({ uid, error: true })
    )
  }, [uid, attempt])

  const ready = !!uid && uid === record?.uid
  const key = id === 'ocean' ? 'event_ocean_progress' : 'hexa_hive_progress'
  return (
    <>
      <CampaignMap
        id={id}
        progress={ready ? record.data?.[key] ?? 0 : 0}
        status={isLoading || (uid && !ready) ? 'loading' : !uid ? 'guest' : record?.error ? 'error' : 'ready'}
        onSignIn={() => setAuthOpen(true)}
        onRetry={() => { setRecord(undefined); setAttempt(n => n + 1) }}
      />
      {authOpen && <AuthModal onClose={() => setAuthOpen(false)} />}
    </>
  )
}

interface MapProps {
  id: Campaign
  progress: number
  status: 'guest' | 'loading' | 'ready' | 'error'
  onSignIn: () => void
  onRetry: () => void
}

const rows = {
  ocean: [[1, 2, 3, 4, 5], [6, 7, 8, 9, 10]],
  bee: [
    [1, 2, 3, 4, 5], [6, 7, 8, 9, 10, 11], [12, 13, 14, 15, 16],
    [17, 18, 19, 20, 21, 22], [23, 24, 25, 26, 27], [28, 29, 30],
  ],
}

export function CampaignMap({ id, progress, status, onSignIn, onRetry }: MapProps) {
  const { t } = useLanguage()
  const { url, total, title, Icon, description, rewards, unit } = campaigns[id]
  const complete = progress >= total
  const next = complete ? 1 : progress + 1
  const playable = status === 'ready'
  const destination = `${url}/${next}`
  const action = complete ? t('events.ui.again') : progress ? t('events.ui.continue') : t('events.ui.start')
  const levelTitle = (n: number) => `${t(unit)} ${n}`
  const endless = (
    <>
      <Infinity size={27} />
      <span><strong>{t('events.ui.endless')}</strong>{!complete && <small>{t('events.ui.endlessNote')}</small>}</span>
      {complete ? <ArrowRight size={17} /> : <LockKeyhole size={15} />}
    </>
  )

  function renderLevel(level: number) {
    const cleared = level <= progress
    const current = level === progress + 1
    const state = cleared ? 'done' : current ? 'current' : 'locked'
    const Status = cleared ? Check : current ? Play : LockKeyhole
    const content = <span>{level}<Status size={13} fill={current ? 'currentColor' : 'none'} /></span>
    const label = levelTitle(level)
    if (playable && (cleared || current)) {
      return (
        <Link key={level} className="map-node" data-state={state} prefetch={false}
          href={`${url}/${level}`} aria-current={current ? 'step' : undefined}
          aria-label={`${label}, ${t(cleared ? 'events.ui.complete' : 'events.ui.play')}`}>
          {content}
        </Link>
      )
    }
    if (status === 'guest' && current) {
      return <button key={level} className="map-node" data-state={state} onClick={onSignIn} aria-label={t('events.ui.signIn')}>{content}</button>
    }
    return (
      <span key={level} className="map-node" data-state={state}>
        {content}<span className="sr-only">{t('events.ui.locked')}</span>
      </span>
    )
  }

  return (
    <EventShell id={id}>
      <section className="event-cover">
        <span className="event-kicker"><Icon size={17} />{t('events.ui.events')} · {total} {t('events.ui.levels')}</span>
        <h1>{t(title)}</h1>
        <p>{t(description)}</p>
        {status === 'loading' && <span className="event-action">{t('common.loading')}</span>}
        {status === 'error' && <button className="event-action" onClick={onRetry}>{t('events.ui.loadError')} {t('events.ui.retry')}</button>}
        {status === 'guest' && <button className="event-action" onClick={onSignIn}>{t('events.ui.signIn')} <ArrowRight size={17} /></button>}
        {playable && <Link className="event-action" href={destination}>{action} · {levelTitle(next)} <ArrowRight size={17} /></Link>}
      </section>
      <div className="campaign-panels">
        <section className="campaign-panel">
          <div className="map-heading">
            <h2><Map size={19} />{t('events.ui.mapTitle')}</h2>
            <span>{progress} / {total}</span>
          </div>
          <progress value={progress} max={total} aria-label={t('events.bee.map.progress')} />
          <div className="level-track">
            {rows[id].map(row => <div className="level-row" key={row[0]}>{row.map(renderLevel)}</div>)}
          </div>
        </section>
        <aside className="campaign-panel">
          <h2><Trophy size={19} />{t('events.ui.rewards')}</h2>
          {Object.entries(rewards).map(([at, tag]) => {
            const reached = progress >= Number(at)
            return (
              <div className="reward-row" key={tag}>
                <div>{levelTitle(Number(at))}</div>
                <PlayerTag tagId={tag} isUnlocked={reached} currentValue={progress} progressTarget={Number(at)} />
                {reached ? <Check size={19} aria-label={t('events.ui.earned')} /> : <LockKeyhole size={15} aria-label={t('events.ui.locked')} />}
              </div>
            )
          })}
          {id === 'ocean' && (complete && playable
            ? <Link className="endless-link" href={url + '/endless'}>{endless}</Link>
            : <div className="endless-link">{endless}</div>)}
          {complete && id === 'bee' && <p className="map-finished">{t('events.bee.map.mastered')}</p>}
        </aside>
      </div>
    </EventShell>
  )
}
