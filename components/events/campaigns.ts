import { Hexagon, Waves } from 'lucide-react'

export const campaigns = {
  ocean: {
    url: '/events/ocean-explorer', total: 10, Icon: Waves,
    title: 'events.ocean.title', description: 'events.ocean.subtitle', unit: 'events.ui.depth',
    rewards: { 5: 'tsunami', 10: 'leviatan' },
  },
  bee: {
    url: '/events/bee-challenges', total: 30, Icon: Hexagon,
    title: 'events.bee.banner.title', description: 'events.bee.banner.description', unit: 'events.ui.level',
    rewards: { 10: 'worker_bee', 20: 'nectar', 30: 'monarch' },
  },
} as const

export type Campaign = keyof typeof campaigns

export function rewardAt(id: Campaign, level: number) {
  const rewards: Partial<Record<number, string>> = campaigns[id].rewards
  return rewards[level]
}
