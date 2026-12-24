'use client'

import { useLanguage } from '@/components/language-provider'
import { PrestigeTag } from '@/components/ui/prestige-tag'

interface OceanTagProps {
  className?: string
  unlocked?: boolean
}

export function KrakenTag(props: OceanTagProps) {
  const { t } = useLanguage()
  return <PrestigeTag tagId="kraken" label={t('tags.kraken')} finish="mythic" {...props} />
}

export function AbyssKingTag(props: OceanTagProps) {
  const { t } = useLanguage()
  return <PrestigeTag tagId="abyss_king" label={t('tags.abyss_king')} finish="mythic" {...props} />
}
