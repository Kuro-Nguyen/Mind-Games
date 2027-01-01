import { countGamesWon, markGameWon, pvpProgress, pvpRecord } from '../tag-progress'
import { PLAYER_TAGS } from '../tags-config'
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

// Pure calculation. Firestore may retry the caller without firing UI side effects.
export function calculateCompletion(params: CompletionParams, userData?: UserStats) {
  const { gameId, mode, difficulty, isWin, timeElapsed, errorsMade } = params
  const currentStats = userData?.stats ?? {}
  const currentUnlockedTags = userData?.unlockedTags ?? []
  // Step A: Update Stats
  const newStats: Record<string, number> = { ...currentStats }
  newStats.total_games = (newStats.total_games || 0) + 1

  const pvp = pvpRecord(userData)
  const previous = pvpProgress(pvp)
  if (mode === 'pvp') {
    pvp.matches++
    if (isWin) pvp.wins++
    newStats.pvp_wins = pvp.wins
    newStats.pvp_win_streak = isWin ? (newStats.pvp_win_streak ?? 0) + 1 : 0

    // The fifth loss arms the tag. Further losses keep it ready until a win.
    const losses = newStats.pvp_loss_streak ?? 0
    newStats.pvp_loss_streak = isWin ? 0 : losses + 1
    newStats.pvp_comeback = isWin && losses >= 5 ? 6 : Math.min(5, newStats.pvp_loss_streak)
  }
  if (gameId === 'minesweeper') {
    newStats.minesweeper_loss_streak = isWin ? 0 : (newStats.minesweeper_loss_streak ?? 0) + 1
  }

  if (isWin) {
    // Basic Wins
    newStats.total_wins = (newStats.total_wins || 0) + 1

    // Flawless Logic (No errors made)
    if (errorsMade === 0) {
      newStats.flawless_streak = (newStats.flawless_streak || 0) + 1
    } else {
      newStats.flawless_streak = 0 // Missing evidence is not a flawless round.
    }

    if (timeElapsed !== undefined && timeElapsed >= 0 && timeElapsed <= 60) {
      newStats.fast_wins = (newStats.fast_wins || 0) + 1
    }

    markGameWon(newStats, gameId)

    // Handle Combined Game Tags (Architect)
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
  }

  newStats.unique_games_won = countGamesWon(newStats)
  const progress: Record<string, number> = { ...newStats, ...pvpProgress(pvp) }
  // A first loss after this update must not erase an already qualifying record.
  progress.pvp_rate_50 = Math.max(previous.pvp_rate_50, progress.pvp_rate_50)
  progress.pvp_rate_70 = Math.max(previous.pvp_rate_70, progress.pvp_rate_70)

  // Step B: Evaluate Unlocks
  const newlyUnlockedTags: string[] = []

  for (const tag of Object.values(PLAYER_TAGS)) {
    if (tag.isSpooky) continue // Retired event tags remain in existing collections.
    if (!currentUnlockedTags.includes(tag.id)) {
      if (tag.conditionType && tag.targetValue !== undefined) {
        const statValue = progress[tag.conditionType] ?? Number(userData?.[tag.conditionType as keyof UserStats] ?? 0);
        if (statValue >= tag.targetValue) {
          newlyUnlockedTags.push(tag.id)
        }
      }
    }
  }

  return { newStats, newlyUnlockedTags }
}
