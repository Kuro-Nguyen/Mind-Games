import { bots, WINS_FOR_TAG, type BotId, type Outcome, type Score, type Settings } from './roster'

export interface MatchRecord extends Settings {
  id: string
  result: Outcome
  score: Score
  seconds: number
  date: number
}

export interface BotStats {
  wins: Partial<Record<BotId, number>>
  played: number
  history: MatchRecord[]
}

export const emptyStats: BotStats = { wins: {}, played: 0, history: [] }

export function addMatch(stats: BotStats, match: MatchRecord) {
  if (stats.history.some(item => item.id === match.id)) return { stats, earned: null }
  const { bot, result } = match
  const before = stats.wins[bot] ?? 0
  const count = before + Number(result === 'win')
  return {
    earned: before < WINS_FOR_TAG && count >= WINS_FOR_TAG ? bots[bot].tag : null,
    stats: {
      wins: { ...stats.wins, [bot]: count },
      played: stats.played + 1,
      history: [match, ...stats.history].slice(0, 20),
    },
  }
}
