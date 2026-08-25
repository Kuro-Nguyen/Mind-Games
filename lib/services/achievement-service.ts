import { PLAYER_TAGS } from '../tags-config'
import { doc, getDoc, updateDoc } from 'firebase/firestore'
import { firestore } from '../firebase'
import type { UserStats } from './user-stats'

export interface CompletionParams {
  userId: string
  gameId: string
  mode: 'solo' | 'pvp'
  difficulty?: string
  isWin: boolean
}

export async function processGameCompletion(params: CompletionParams) {
  const { userId, gameId, mode, difficulty, isWin } = params

  if (!userId) return { newStats: {}, newlyUnlockedTags: [] }

  const userRef = doc(firestore, 'users', userId)
  const userSnap = await getDoc(userRef)

  if (!userSnap.exists()) {
    return { newStats: {}, newlyUnlockedTags: [] }
  }

  const userData = userSnap.data() as UserStats
  const currentStats = userData.stats || {}
  const currentUnlockedTags = userData.unlockedTags || []

  // Step A: Update Stats
  const newStats: Record<string, number> = { ...currentStats }

  newStats.total_games = (newStats.total_games || 0) + 1

  if (isWin && mode === 'pvp') {
    newStats.pvp_wins = (newStats.pvp_wins || 0) + 1
  }

  if (isWin && gameId === 'sudoku' && difficulty?.toLowerCase() === 'extreme') {
    newStats.sudoku_extreme_wins = (newStats.sudoku_extreme_wins || 0) + 1
  }

  if (isWin && gameId === 'event_mid_autumn') {
    newStats.event_mid_autumn = (newStats.event_mid_autumn || 0) + 1
  }

  // Step B: Evaluate Unlocks
  const newlyUnlockedTags: string[] = []

  for (const tag of Object.values(PLAYER_TAGS)) {
    if (!currentUnlockedTags.includes(tag.id)) {
      if (tag.conditionType && tag.targetValue !== undefined) {
        if ((newStats[tag.conditionType] || 0) >= tag.targetValue) {
          newlyUnlockedTags.push(tag.id)
        }
      }
    }
  }

  // Step C: Database Update
  const updatedTags = [...currentUnlockedTags, ...newlyUnlockedTags]

  await updateDoc(userRef, {
    stats: newStats,
    unlockedTags: updatedTags
  })

  return { newStats, newlyUnlockedTags }
}
