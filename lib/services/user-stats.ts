import { doc, getDoc, increment, arrayUnion, runTransaction } from 'firebase/firestore'
import { calculateCompletion } from './achievement-service'
import { firestore } from '@/lib/firebase'

export interface MatchData {
  gameId: string
  mode: 'solo' | 'pvp'
  difficulty: 'Easy' | 'Medium' | 'Hard' | 'Extreme'
  timeSpent: number // seconds
  isWin: boolean
  opponent?: string
  resultId: string
  errorsMade?: number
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
  recentResultIds?: string[]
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

function notify(tags: string[]) {
  if (tags.length && typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('achievements-unlocked', { detail: tags }))
  }
}

export async function recordMatchResult(userId: string, matchData: MatchData) {
  if (!userId || !matchData.resultId) return
  const userRef = doc(firestore, 'users', userId)
  const { gameId, isWin, difficulty, mode, resultId } = matchData
  const totalXP = (isWin ? 10 : 2) * getDifficultyMultiplier(difficulty)
  const weights = getGameSkillWeights(gameId)
  const summary = {
    id: resultId,
    game: gameId.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' '),
    mode: mode === 'pvp' ? 'PvP' : 'Solo',
    result: isWin ? 'Win' : 'Loss',
    opponent: matchData.opponent || '-',
    date: new Date().toISOString().split('T')[0],
  }
  const earned = await runTransaction(firestore, async tx => {
    const current = (await tx.get(userRef)).data() as UserStats | undefined
    const ids = current?.recentResultIds ?? []
    if (ids.includes(resultId)) return []
    const { newStats, newlyUnlockedTags } = calculateCompletion({
      userId, gameId, mode, difficulty, isWin, timeElapsed: matchData.timeSpent, errorsMade: matchData.errorsMade,
    }, current)
    tx.set(userRef, {
      totalMatches: increment(1),
      ...(mode === 'pvp' ? { totalPvpMatches: increment(1), pvpWins: increment(isWin ? 1 : 0) } : {}),
      ...Object.fromEntries(Object.entries(weights).map(([skill, weight]) => [skill + 'XP', increment(weight * totalXP)])),
      recentMatches: [summary, ...(current?.recentMatches ?? [])].slice(0, 10),
      // Bounded retry window keeps the profile document from growing without limit.
      recentResultIds: [resultId, ...ids].slice(0, 100),
      stats: newStats,
      ...(newlyUnlockedTags.length ? { unlockedTags: arrayUnion(...newlyUnlockedTags) } : {}),
    }, { merge: true })
    return newlyUnlockedTags
  })
  notify(earned)
  return { newlyUnlockedTags: earned }
}

const milestones = {
  event_ocean_progress: { 5: 'tsunami', 10: 'leviatan' },
  event_ocean_endless_progress: { 15: 'kraken', 30: 'abyss_king' },
  hexa_hive_progress: { 10: 'worker_bee', 20: 'nectar', 30: 'monarch' },
} as const

async function saveProgress(userId: string, field: keyof typeof milestones, level: number) {
  if (!userId || !Number.isSafeInteger(level) || level < 1) throw new Error('Invalid progress')
  const player = doc(firestore, 'users', userId)
  const result = await runTransaction(firestore, async tx => {
    const data = (await tx.get(player)).data() as UserStats | undefined
    const prior = data?.[field] ?? 0
    const best = Math.max(prior, level)
    const earned = Object.entries(milestones[field])
      .filter(([threshold, tag]) => best >= Number(threshold) && !data?.unlockedTags?.includes(tag))
      .map(([, tag]) => tag)
    if (prior < best || earned.length) {
      tx.set(player, {
        [field]: best,
        ...(earned.length ? { unlockedTags: arrayUnion(...earned) } : {}),
      }, { merge: true })
    }
    return { best, earned }
  })
  notify(result.earned)
  return result.best
}

export const updateOceanProgress = (uid: string, level: number) => saveProgress(uid, 'event_ocean_progress', level)
export const updateEndlessProgress = (uid: string, level: number) => saveProgress(uid, 'event_ocean_endless_progress', level)
export const updateHexaHiveProgress = (uid: string, level: number) => saveProgress(uid, 'hexa_hive_progress', level)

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
