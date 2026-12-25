'use client'

import { useEffect, useMemo, useState } from 'react'
import { ENDLESS_LEVELS } from '@/lib/endless-levels'
import { EventShell } from '@/components/events/event-shell'
import { OceanBoard } from '@/components/events/ocean/ocean-board'
import { PlayerTag } from '@/components/ui/player-tag'
import { useLanguage } from '@/components/language-provider'
import { useAuth } from '@/components/auth-provider'
import { getEndlessProgress, updateEndlessProgress, unlockUserTag } from '@/lib/services/user-stats'

const milestones = [{ depth: 15, id: 'kraken' }, { depth: 30, id: 'abyss_king' }]

export default function EndlessOceanPage() {
  const { user, isLoading } = useAuth()
  const { t } = useLanguage()
  const uid = user?.uid
  return isLoading ? <p>{t('common.loading')}</p> : <EndlessDive key={uid} uid={uid} />
}

function EndlessDive({ uid }: { uid?: string }) {
  const { t } = useLanguage()
  const [score, setScore] = useState<number | null>(null)
  const [boardKey, setBoardKey] = useState(0)
  const [cleared, setCleared] = useState(false)

  useEffect(() => {
    let active = true
    async function load() {
      const saved = uid ? await getEndlessProgress(uid).catch(() => 0) : 0
      if (!active) return
      setScore(saved)
      if (uid) {
        for (const tag of milestones) {
          if (saved >= tag.depth) unlockUserTag(uid, tag.id).catch(console.error)
        }
      }
    }
    load()
    return () => { active = false }
  }, [uid])

  const depth = score ?? 0
  const config = useMemo(() => ({
    ...ENDLESS_LEVELS[depth % ENDLESS_LEVELS.length], level: depth + 1,
  }), [depth])
  const reward = cleared && milestones.find(m => m.depth === depth + 1)
  const completed = depth + Number(cleared)

  // Keep the solved board visible for a moment, then advance exactly once.
  useEffect(() => {
    if (!cleared) return
    const timer = setTimeout(() => {
      setCleared(false)
      setScore(depth + 1)
    }, reward ? 4000 : 1500)
    return () => clearTimeout(timer)
  }, [cleared, depth, reward])

  function complete() {
    setCleared(true)
    if (!uid) return
    updateEndlessProgress(uid, depth + 1).catch(console.error)
    const tag = milestones.find(m => m.depth === depth + 1)
    if (tag) unlockUserTag(uid, tag.id).catch(console.error)
  }

  return (
    <EventShell id="ocean" level={depth + 1} endless>
      {score === null ? <p>{t('common.loading')}</p> : (
        <>
          <OceanBoard key={`${depth}-${boardKey}`} levelConfig={config} onComplete={complete}
            isEndless onReload={() => setBoardKey(key => key + 1)} />
          <div className="endless-progress" role="status">
            {cleared ? <strong>{t('events.ui.cleared')}</strong> :
              depth < 30 && t(depth < 15 ? 'events.ocean.endless.hint15' : 'events.ocean.endless.hint30')}
            {milestones.map(tag => (
              <PlayerTag key={tag.id} tagId={tag.id} isUnlocked={completed >= tag.depth}
                currentValue={completed} progressTarget={tag.depth} />
            ))}
          </div>
          {reward && (
            <div className="endless-reward" role="status">
              <strong>{t('events.ocean.endless.unlocked')}</strong>
              <PlayerTag tagId={reward.id} />
            </div>
          )}
        </>
      )}
    </EventShell>
  )
}
