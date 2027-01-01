import { GAMES } from './games'
import type { UserStats } from './services/user-stats'

const mainGames = new Set(GAMES.map(game => game.id))
const playedKey = (id: string) => 'played_' + id.replaceAll('-', '_')

export function markGameWon(stats: Record<string, number>, gameId: string) {
  if (mainGames.has(gameId)) stats[playedKey(gameId)] = 1
}

export function countGamesWon(stats: Record<string, number>) {
  // Older counters included event IDs. Only the individual main-game flags count.
  return GAMES.filter(game => stats[playedKey(game.id)] > 0).length
}

export function pvpRecord(profile?: UserStats) {
  return {
    matches: profile?.totalPvpMatches ?? 0,
    wins: profile?.pvpWins ?? profile?.stats?.pvp_wins ?? 0,
  }
}

// Both requirements must be met. Compare integers so exactly 50% or 70% stays locked.
function rateProgress(matches: number, wins: number, threshold: number) {
  const requiredWins = Math.floor(matches * threshold / 100) + 1
  return Math.min(100, Math.floor(matches * 100 / 51), Math.floor(wins * 100 / requiredWins))
}

export function pvpProgress({ matches, wins }: ReturnType<typeof pvpRecord>) {
  return {
    totalPvpMatches: matches,
    pvp_wins: wins,
    pvp_rate_50: rateProgress(matches, wins, 50),
    pvp_rate_70: rateProgress(matches, wins, 70),
  }
}
