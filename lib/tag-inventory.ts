import type { UserStats } from './services/user-stats'
import type { PlayerTag, TagRarity } from '../types/tags'
import { countGamesWon, pvpProgress, pvpRecord } from './tag-progress'
import { getTagTier } from './tags-config'

export const RARITIES = ['mythic', 'epic', 'elite', 'common', 'event'] as const satisfies readonly TagRarity[]
export const ORDERS = ['rarity', 'az', 'za', 'progress'] as const
export type InventoryOrder = typeof ORDERS[number]
export type InventoryFilter = 'all' | 'owned' | 'locked'

export function inventoryItems(tags: PlayerTag[], stats: UserStats, translate: (key: string) => string) {
  const earned = new Set(stats.unlockedTags)
  const record = pvpRecord(stats)
  const counters: Record<string, number> = {
    ...stats.stats, ...pvpProgress(record), unique_games_won: countGamesWon(stats.stats ?? {}),
  }
  return tags.flatMap(tag => {
    const key = tag.conditionType
    const manual = !key || key === 'manual_grant'
    const recorded = manual ? 0 : Number(counters[key] ?? stats[key as keyof UserStats] ?? 0)
    const value = key === 'hexa_hive_level' ? Math.max(recorded, stats.hexa_hive_progress ?? 0) : recorded
    const unlocked = earned.has(tag.id) || (!manual && tag.targetValue !== undefined && value >= tag.targetValue)
    if (tag.isSecret && !unlocked) return []

    const tier = getTagTier(tag, value)
    const goal = tag.tiers?.find(t => t.level === (unlocked ? tier + 1 : 1))?.targetValue
      ?? (!unlocked && !manual ? tag.targetValue : undefined)
    let progressLabel: string | undefined
    if (!unlocked && key?.startsWith('pvp_rate_')) {
      const rate = record.matches ? record.wins * 100 / record.matches : 0
      progressLabel = `${record.matches} PvP · ${Number(rate.toFixed(2))}%`
    } else if (!unlocked && key === 'pvp_comeback' && value === 5) {
      progressLabel = translate('tags.comebackReady')
    }
    return [{ tag, name: translate(tag.nameKey), value, tier, unlocked, goal, progressLabel }]
  })
}

export type InventoryItem = ReturnType<typeof inventoryItems>[number]

function normalize(text: string) {
  return text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replaceAll('đ', 'd').trim()
}

export function selectTags(items: InventoryItem[], query: string, filter: InventoryFilter, order: InventoryOrder, locale: string) {
  const term = normalize(query)
  const collator = new Intl.Collator(locale, { sensitivity: 'base', numeric: true })
  const progress = (item: InventoryItem) => item.goal ? item.value / item.goal : -1

  return items.filter(item =>
    (filter === 'all' || item.unlocked === (filter === 'owned')) &&
    (!term || normalize(item.name).includes(term))
  ).sort((a, b) => {
    if (order === 'progress') {
      const diff = progress(b) - progress(a)
      if (diff) return diff
    }
    if (order === 'rarity' && a.unlocked !== b.unlocked) return a.unlocked ? -1 : 1
    return collator.compare(a.name, b.name) * (order === 'za' ? -1 : 1)
  })
}
