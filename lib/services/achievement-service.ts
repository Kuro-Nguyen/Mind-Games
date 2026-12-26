import { PLAYER_TAGS } from '../tags-config'
import { doc, getDoc, setDoc } from 'firebase/firestore'
import { firestore } from '../firebase'
import type { UserStats } from './user-stats'

export interface CompletionParams {
  userId: string
  gameId: string
  mode: 'solo' | 'pvp'
  difficulty?: string
  isWin: boolean
  timeElapsed?: number; // Time in seconds
  errorsMade?: number;  // Number of errors/undos used
}

// NOTE: Frontend components MUST pass `timeElapsed` and `errorsMade` in the payload 
// when calling this service to properly increment the Speed Demon and Flawless tags.
export async function processGameCompletion(params: CompletionParams) {
  const { userId, gameId, mode, difficulty, isWin, timeElapsed, errorsMade } = params

  if (!userId) return { newStats: {}, newlyUnlockedTags: [] }

  const userRef = doc(firestore, 'users', userId)
  const userSnap = await getDoc(userRef)

  let currentStats: Record<string, number> = {}
  let currentUnlockedTags: string[] = []
  let userData: UserStats | null = null

  if (userSnap.exists()) {
    userData = userSnap.data() as UserStats
    currentStats = userData.stats || {}
    currentUnlockedTags = userData.unlockedTags || []
  }

  // Step A: Update Stats
  const newStats: Record<string, number> = { ...currentStats }
  newStats.total_games = (newStats.total_games || 0) + 1

  if (isWin) {
    // Basic Wins
    newStats.total_wins = (newStats.total_wins || 0) + 1

    // PvP Logic
    if (mode === 'pvp') {
      newStats.pvp_wins = (newStats.pvp_wins || 0) + 1
      newStats.pvp_win_streak = (newStats.pvp_win_streak || 0) + 1
    }

    // Flawless Logic (No errors made)
    if (errorsMade === 0) {
      newStats.flawless_streak = (newStats.flawless_streak || 0) + 1
    } else if (errorsMade !== undefined && errorsMade > 0) {
      newStats.flawless_streak = 0 // Reset on win with errors
    }

    // Speed Demon Logic (Under 60 seconds)
    if (timeElapsed !== undefined && timeElapsed <= 60) {
      newStats.fast_wins = (newStats.fast_wins || 0) + 1
    }

    // 1. Mark game as played for the Polymath (Học Giả) tag
    const playedKey = `played_${gameId.replace(/-/g, '_')}`;
    if (!newStats[playedKey]) {
      newStats[playedKey] = 1;
      newStats.unique_games_won = (newStats.unique_games_won || 0) + 1;

      // Keep the existing milestone of 15 different wins.
      if (newStats.unique_games_won >= 15) {
        newStats.all_games_played = 1;
      }
    }

    // 2. Handle Combined Game Tags (Architect)
    if (gameId === 'bridges' || gameId === 'shikaku') {
      newStats.bridge_shikaku_wins = (newStats.bridge_shikaku_wins || 0) + 1;
    }

    // 3. Handle Specific Game Conditions
    if (gameId === 'sudoku' && difficulty?.toLowerCase() === 'extreme') {
      newStats.sudoku_extreme_wins = (newStats.sudoku_extreme_wins || 0) + 1;
    }

    if (gameId === 'event_mid_autumn') {
      newStats.event_mid_autumn = (newStats.event_mid_autumn || 0) + 1;
    }

    // 4. Handle Individual Game Tags (Exact Match with Frontend IDs)
    const gameWinMap: Record<string, string> = {
      'minesweeper': 'minesweeper_wins',
      'light-up': 'light_up_wins',
      'water-sort': 'water_sort_wins',
      'tents-and-trees': 'tents_trees_wins', // Fixed typo
      'queens': 'queens_wins',
      'kakuro': 'kakuro_wins',
      'futoshiki': 'futoshiki_wins',
      'shift-maze': 'shift_maze_wins',
      'glyph-match': 'glyph_match_wins',
      'flip': 'flip_wins',
      'fold': 'fold_wins',
      'grid-shift': 'grid_shift_wins',
      'twiddle': 'twiddle_wins',
      'untangle': 'untangle_wins',
      'binairo': 'binairo_wins',
      'pipes': 'pipes_wins',
      'fog-labyrinth': 'fog_labyrinth_wins',
      'sudoku': 'sudoku_wins'
    };

    const statKey = gameWinMap[gameId];
    if (statKey) {
      newStats[statKey] = (newStats[statKey] || 0) + 1;
    }

  } else {
    // LOST GAME - Reset Streaks
    newStats.flawless_streak = 0
    if (mode === 'pvp') {
      newStats.pvp_win_streak = 0
    }
  }

  // Step B: Evaluate Unlocks
  const newlyUnlockedTags: string[] = []

  for (const tag of Object.values(PLAYER_TAGS)) {
    if (tag.isSpooky) continue // Retired event tags remain in existing collections.
    if (!currentUnlockedTags.includes(tag.id)) {
      if (tag.conditionType && tag.targetValue !== undefined) {
        const statValue = newStats[tag.conditionType] || (userData ? (userData as any)[tag.conditionType] : 0) || 0;
        if (statValue >= tag.targetValue) {
          newlyUnlockedTags.push(tag.id)
        }
      }
    }
  }

  // Step C: Database Update
  const updatedTags = [...currentUnlockedTags, ...newlyUnlockedTags]

  await setDoc(userRef, { stats: newStats, unlockedTags: updatedTags }, { merge: true })

  console.log('✅ Achievements successfully tracked:', newStats)

  return { newStats, newlyUnlockedTags }
}
