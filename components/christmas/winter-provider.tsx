'use client'

import { useContext, createContext, useEffect, useState, type ReactNode } from 'react'
import Link from 'next/link'
import { useAuth } from '@/components/auth-provider'
import { useLanguage } from '@/components/language-provider'
import { clearChristmas, isPreview, loadChristmas } from '@/lib/services/christmas'
import type { Progress, Track } from '@/lib/christmas/progress'

export const mapUrl = '/events/christmas'
export const levelUrl = (track: Track, level: number) => mapUrl + '/' + track + '/' + level
export const floorUrl = (track: Track, floor: number) => mapUrl + '/' + track + '/endless/' + floor

interface WinterContext {
  progress: Progress
  preview: boolean
  guest: boolean
  save: (track: Track, level: number, moves: number, endless: boolean) => Promise<string[]>
}
const Winter = createContext<WinterContext | null>(null)

export function useWinter() {
  const { t, locale } = useLanguage()
  const vi = locale === 'vi'
  const titles = vi ? { sleigh: 'Đường xe tuyết', chimney: 'Quà trên mái nhà' } :
    { sleigh: 'Sleigh Run', chimney: 'Rooftop Delivery' }
  const context = useContext(Winter)
  if (!context) throw Error('Missing Christmas progress')
  return { ...context, vi, t, titles }
}

export function WinterProvider({ children }: { children: ReactNode }) {
  const { user, isLoading } = useAuth()
  const { t } = useLanguage()
  if (isLoading) return <div className="winter-loading" role="status">{t('common.loading')}</div>
  return <Session uid={user?.uid} key={user?.uid ?? 'guest'}>{children}</Session>
}

function Session({ uid, children }: { uid?: string, children: ReactNode }) {
  const { t } = useLanguage()
  const [attempt, setAttempt] = useState(0)
  const [failed, setFailed] = useState(false)
  const [progress, set] = useState<Progress>()
  useEffect(() => {
    let active = true
    const load = () => loadChristmas(uid).then(data => {
      if (active) { set(data); setFailed(false) }
    }).catch(() => { if (active) setFailed(true) })
    load()
    const sync = (e: StorageEvent) => {
      if (e.key?.startsWith('mind-games:christmas:') && (isPreview() || !uid)) load()
    }
    window.addEventListener('storage', sync)
    return () => { active = false; window.removeEventListener('storage', sync) }
  }, [attempt, uid])

  async function save(track: Track, level: number, moves: number, endless: boolean) {
    const result = await clearChristmas(track, level, moves, endless, uid)
    set(result.progress)
    return result.earned
  }

  if (failed) return <div className="winter-loading" role="alert">{t('events.ui.loadError')}
    <button onClick={() => { setFailed(false); setAttempt(a => a + 1) }}>{t('events.ui.retry')}</button>
    <Link href="/">{t('profile.backToHome')}</Link>
  </div>
  if (!progress) return <div className="winter-loading" role="status">{t('common.loading')}</div>
  return <Winter.Provider value={{ progress, save, preview: isPreview(), guest: !uid }}>{children}</Winter.Provider>
}
