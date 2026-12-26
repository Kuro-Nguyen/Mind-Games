import { doc, getDoc, setDoc, updateDoc, increment, arrayUnion } from 'firebase/firestore'
import { firestore } from '@/lib/firebase'

export interface MatchData {
  gameId: string
  mode: 'solo' | 'pvp'
  difficulty: 'Easy' | 'Medium' | 'Hard' | 'Extreme'
  timeSpent: number // seconds
  isWin: boolean
  opponent?: string
}

export interface UserStats {
  event_ocean_progress?: number; // Tracks levels 0 through 10
  event_ocean_endless_progress?: number;
  hexa_hive_progress?: number;   // Tracks Bee Challenges campaign progress (1-30)
  spookyProgress?: { lightup: number; watersort: number; tents: number; glyph: number; queens: number; bridges: number };
  totalMatches: number
  pvpWins: number
  totalPvpMatches: number
  logicXP: number
  mathXP: number
  spatialXP: number
  observationXP: number
  speedXP: number
  memoryXP: number
  recentMatches: Array<{
    id: string
    game: string
    mode: string
    result: string
    opponent: string
    date: string
  }>
  friendCode?: string
  displayName?: string
  photoURL?: string
  unlockedTags?: string[]
  equippedTags?: string[]
  stats?: {
    totalGamesPlayed: number
    pvpWins: number
    [key: string]: number
  }
}

/**
 * Returns XP multipliers based on game type.
 * These define which skills are exercised by each game.
 */
function getGameSkillWeights(gameId: string) {
  const weights = { logic: 0, math: 0, spatial: 0, observation: 0, speed: 1, memory: 0 } // speed always gets a little something
  
  switch (gameId) {
    case 'sudoku':
    case 'kakuro':
    case 'futoshiki':
    case 'binairo':
      weights.logic = 3; weights.math = 2; weights.observation = 1; break;
    case 'minesweeper':
    case 'flip':
    case 'light-up':
      weights.logic = 2; weights.observation = 3; break;
    case 'shikaku':
    case 'tents-and-trees':
    case 'queens':
      weights.logic = 3; weights.spatial = 2; break;
    case 'twiddle':
    case 'grid-shift':
    case 'fold':
    case 'water-sort':
    case 'pipes':
    case 'bridges':
      weights.logic = 2; weights.spatial = 3; break;
    case 'untangle':
    case 'shift-maze':
    case 'fog-labyrinth':
      weights.spatial = 3; weights.observation = 2; break;
    case 'glyph-match':
      weights.observation = 2; weights.memory = 3; break;
    default:
      weights.logic = 1; weights.observation = 1; break;
  }
  return weights
}

/**
 * Returns XP multiplier based on difficulty.
 */
function getDifficultyMultiplier(difficulty: string) {
  switch (difficulty.toLowerCase()) {
    case 'easy': return 1
    case 'medium': return 2
    case 'hard': return 3
    case 'extreme': return 5
    default: return 1
  }
}

import { processGameCompletion } from './achievement-service'

export async function recordMatchResult(userId: string, matchData: MatchData) {
  if (!userId) return

  const userDocRef = doc(firestore, 'users', userId)
  const userDocSnap = await getDoc(userDocRef)

  // XP Calculation
  const isWin = matchData.isWin
  const diffMult = getDifficultyMultiplier(matchData.difficulty)
  const baseXP = isWin ? 10 : 2 // Give a little XP even on loss
  const totalXP = baseXP * diffMult
  
  const weights = getGameSkillWeights(matchData.gameId)
  
  // Create the lightweight summary for the recent matches history
  const matchSummary = {
    id: Date.now().toString(),
    game: matchData.gameId.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' '),
    mode: matchData.mode === 'pvp' ? 'PvP' : 'Solo',
    result: isWin ? 'Win' : 'Loss',
    opponent: matchData.opponent || '-',
    date: new Date().toISOString().split('T')[0] // YYYY-MM-DD
  }

  if (!userDocSnap.exists()) {
    // Create new user stats document
    const initialStats: UserStats = {
      totalMatches: 1,
      pvpWins: (matchData.mode === 'pvp' && isWin) ? 1 : 0,
      totalPvpMatches: matchData.mode === 'pvp' ? 1 : 0,
      logicXP: weights.logic * totalXP,
      mathXP: weights.math * totalXP,
      spatialXP: weights.spatial * totalXP,
      observationXP: weights.observation * totalXP,
      speedXP: weights.speed * totalXP,
      memoryXP: weights.memory * totalXP,
      recentMatches: [matchSummary],
      unlockedTags: [],
      equippedTags: [],
      stats: {
        totalGamesPlayed: 1,
        pvpWins: (matchData.mode === 'pvp' && isWin) ? 1 : 0,
        ...(isWin && matchData.gameId === 'sudoku' && matchData.difficulty === 'Extreme' ? { sudoku_extreme_wins: 1 } : {}),
        ...(isWin && matchData.gameId === 'event_mid_autumn' ? { event_mid_autumn: 1 } : {})
      }
    }
    await setDoc(userDocRef, initialStats)
  } else {
    // Ensure recentMatches array doesn't exceed 10 items.
    const currentData = userDocSnap.data() as UserStats
    const currentHistory = currentData.recentMatches || []
    
    const newHistory = [matchSummary, ...currentHistory].slice(0, 10)

    const updates: any = {
      totalMatches: increment(1),
      logicXP: increment(weights.logic * totalXP),
      mathXP: increment(weights.math * totalXP),
      spatialXP: increment(weights.spatial * totalXP),
      observationXP: increment(weights.observation * totalXP),
      speedXP: increment(weights.speed * totalXP),
      memoryXP: increment(weights.memory * totalXP),
      recentMatches: newHistory
    }

    if (matchData.mode === 'pvp') {
      updates.totalPvpMatches = increment(1)
      if (isWin) {
        updates.pvpWins = increment(1)
      }
    }

    await updateDoc(userDocRef, updates)
  }

  // Fire achievement engine
  const { newlyUnlockedTags } = await processGameCompletion({
    userId,
    gameId: matchData.gameId,
    mode: matchData.mode,
    difficulty: matchData.difficulty,
    timeElapsed: matchData.timeSpent,
    errorsMade: 0,
    isWin
  })

  if (newlyUnlockedTags.length > 0) {
    // Optionally fire a window event for the UI to pick up
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('achievements-unlocked', { detail: newlyUnlockedTags }))
    }
  }

  return { newlyUnlockedTags }
}

export async function updateOceanProgress(userId: string, levelCleared: number) {
  if (!userId) return;
  const userDocRef = doc(firestore, 'users', userId)
  const userDocSnap = await getDoc(userDocRef)
  
  if (userDocSnap.exists()) {
    const data = userDocSnap.data() as UserStats;
    const currentProgress = data.event_ocean_progress || 0;
    
    const unlockedTags = data.unlockedTags || [];
    const newTagsUnlocked: string[] = [];
    
    if (levelCleared >= 5 && !unlockedTags.includes('tsunami')) {
      newTagsUnlocked.push('tsunami');
    }
    if (levelCleared >= 10 && !unlockedTags.includes('leviatan')) {
      newTagsUnlocked.push('leviatan');
    }

    const updates: any = {};
    if (levelCleared >= currentProgress) {
      updates.event_ocean_progress = levelCleared;
    }
    if (newTagsUnlocked.length > 0) {
      updates.unlockedTags = arrayUnion(...newTagsUnlocked);
    }

    if (Object.keys(updates).length > 0) {
      await updateDoc(userDocRef, updates);
    }
    
    if (newTagsUnlocked.length > 0 && typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('achievements-unlocked', { detail: newTagsUnlocked }));
    }
  } else {
    const newTagsUnlocked: string[] = [];
    if (levelCleared >= 5) newTagsUnlocked.push('tsunami');
    if (levelCleared >= 10) newTagsUnlocked.push('leviatan');

    const data: any = { event_ocean_progress: levelCleared };
    if (newTagsUnlocked.length > 0) {
      data.unlockedTags = newTagsUnlocked;
    }

    await setDoc(userDocRef, data, { merge: true });
    
    if (newTagsUnlocked.length > 0 && typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('achievements-unlocked', { detail: newTagsUnlocked }));
    }
  }
}

export async function getEndlessProgress(userId: string): Promise<number> {
  if (!userId) return 0;
  const userDocRef = doc(firestore, 'users', userId);
  const userDocSnap = await getDoc(userDocRef);
  if (userDocSnap.exists()) {
    const data = userDocSnap.data() as UserStats;
    return data.event_ocean_endless_progress || 0;
  }
  return 0;
}

export async function updateEndlessProgress(userId: string, newScore: number) {
  if (!userId) return;
  const userDocRef = doc(firestore, 'users', userId);
  const userDocSnap = await getDoc(userDocRef);
  
  if (userDocSnap.exists()) {
    const data = userDocSnap.data() as UserStats;
    const currentScore = data.event_ocean_endless_progress || 0;
    if (newScore > currentScore) {
      await updateDoc(userDocRef, { event_ocean_endless_progress: newScore });
    }
  } else {
    await setDoc(userDocRef, { event_ocean_endless_progress: newScore }, { merge: true });
  }
}

export async function unlockUserTag(userId: string, tagId: string) {
  if (!userId) return;
  const userDocRef = doc(firestore, 'users', userId);
  const snap = await getDoc(userDocRef);
  if (snap.exists()) {
    const data = snap.data() as UserStats;
    const unlockedTags = data.unlockedTags || [];
    if (!unlockedTags.includes(tagId)) {
      await updateDoc(userDocRef, {
        unlockedTags: arrayUnion(tagId)
      });
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('achievements-unlocked', { detail: [tagId] }));
      }
    }
  }
}

// ── Bee Challenges Progress ─────────────────────────────────────────────────

/**
 * Persists Bee Challenges campaign progress to Firestore.
 *
 * Uses a high-water-mark pattern: the stored value only ever increases, so
 * replaying an already-completed level does not overwrite a higher score.
 *
 * @param userId    Firebase user UID.
 * @param level     The level number just completed (1-based, max 30).
 * @returns         The new persisted progress value (may equal `level` or an
 *                  existing higher value if already surpassed).
 * @throws          Re-throws Firestore errors so the caller can handle them.
 */
export async function updateHexaHiveProgress(
  userId: string,
  level: number,
): Promise<number> {
  if (!userId) throw new Error('updateHexaHiveProgress: userId is required');

  const userDocRef = doc(firestore, 'users', userId);
  const snap = await getDoc(userDocRef);

  const existingProgress: number = snap.exists()
    ? (snap.data() as UserStats).hexa_hive_progress ?? 0
    : 0;

  // Only write if we have a new personal best.
  if (level > existingProgress) {
    await setDoc(userDocRef, { hexa_hive_progress: level }, { merge: true });
    return level;
  }

  return existingProgress;
}
