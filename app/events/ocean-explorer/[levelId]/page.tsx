'use client'

import { useParams } from 'next/navigation'
import { OceanBoard } from '@/components/events/ocean/ocean-board'
import { EventShell } from '@/components/events/event-shell'
import { useLanguage } from '@/components/language-provider'
import { OCEAN_LEVELS } from '@/lib/ocean-explorer-levels'

export default function OceanLevelPage() {
  const { t } = useLanguage()
  const { levelId } = useParams<{ levelId: string }>()
  const config = OCEAN_LEVELS.find(l => l.level === Number(levelId))
  return (
    <EventShell id="ocean" level={config?.level ?? 0}>
      {config ? <OceanBoard key={levelId} levelConfig={config} /> : <p>{t('events.ui.invalid')}</p>}
    </EventShell>
  )
}
