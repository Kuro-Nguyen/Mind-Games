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
  isSpooky?: boolean;
}

// NOTE: Frontend components MUST pass `timeElapsed` and `errorsMade` in the payload 
// when calling this service to properly increment the Speed Demon and Flawless tags.
export async function processGameCompletion(params: CompletionParams) {
  const { userId, gameId, mode, difficulty, isWin, timeElapsed, errorsMade, isSpooky } = params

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

      // Assuming 15 standard mini-games in the system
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
    if (!currentUnlockedTags.includes(tag.id)) {
      if (tag.conditionType && tag.targetValue !== undefined) {
        const statValue = newStats[tag.conditionType] || (userData ? (userData as any)[tag.conditionType] : 0) || 0;
        if (statValue >= tag.targetValue) {
          newlyUnlockedTags.push(tag.id)
        }
      }
    }
  }

  // Spooky Event Logic
  let newSpookyProgress = userData?.spookyProgress || { lightup: 0, watersort: 0, tents: 0, glyph: 0, queens: 0, bridges: 0 };
  
  if (isSpooky && isWin) {
    newSpookyProgress = { ...newSpookyProgress };
    if (gameId === 'light-up') newSpookyProgress.lightup += 1;
    if (gameId === 'water-sort') newSpookyProgress.watersort += 1;
    if (gameId === 'tents-and-trees') newSpookyProgress.tents += 1;
    if (gameId === 'glyph-match') newSpookyProgress.glyph += 1;
    if (gameId === 'queens') newSpookyProgress.queens += 1;
    if (gameId === 'bridges') newSpookyProgress.bridges += 1;

    if (newSpookyProgress.lightup >= 10 && !currentUnlockedTags.includes('zombie')) newlyUnlockedTags.push('zombie');
    if (newSpookyProgress.watersort >= 10 && !currentUnlockedTags.includes('witch')) newlyUnlockedTags.push('witch');
    if (newSpookyProgress.tents >= 10 && !currentUnlockedTags.includes('werewolf')) newlyUnlockedTags.push('werewolf');
    if (newSpookyProgress.glyph >= 10 && !currentUnlockedTags.includes('trick_or_treat')) newlyUnlockedTags.push('trick_or_treat');
    if (newSpookyProgress.queens >= 10 && !currentUnlockedTags.includes('dracula')) newlyUnlockedTags.push('dracula');
    if (newSpookyProgress.bridges >= 10 && !currentUnlockedTags.includes('mummy')) newlyUnlockedTags.push('mummy');
  }

  const baseSpookyTags = ['zombie', 'witch', 'werewolf', 'trick_or_treat', 'dracula', 'mummy'];
  let unlockedBaseSpookyCount = 0;
  for (const tag of baseSpookyTags) {
    if (currentUnlockedTags.includes(tag) || newlyUnlockedTags.includes(tag)) {
      unlockedBaseSpookyCount++;
    }
  }

  if (unlockedBaseSpookyCount >= 3 && !currentUnlockedTags.includes('frankenstein') && !newlyUnlockedTags.includes('frankenstein')) {
    newlyUnlockedTags.push('frankenstein');
  }
  if (unlockedBaseSpookyCount === 6 && !currentUnlockedTags.includes('jack_o_lantern') && !newlyUnlockedTags.includes('jack_o_lantern')) {
    newlyUnlockedTags.push('jack_o_lantern');
  }

  // Step C: Database Update
  const updatedTags = [...currentUnlockedTags, ...newlyUnlockedTags]

  const updates: any = {
    stats: newStats,
    unlockedTags: updatedTags
  };
  if (isSpooky && isWin) {
    updates.spookyProgress = newSpookyProgress;
  }

  await setDoc(userRef, updates, { merge: true })

  console.log('✅ Achievements successfully tracked:', newStats)

  return { newStats, newlyUnlockedTags }
}
