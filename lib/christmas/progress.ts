export const tracks = ['sleigh', 'chimney'] as const
export type Track = typeof tracks[number]
export const totals = { sleigh: 15, chimney: 10 } as const
export const totalBasic = totals.sleigh + totals.chimney
export const milestones = { sleigh: [7, totals.sleigh], chimney: [5, totals.chimney] } as const
export const endlessTarget = 10
export const rewardIds = {
  sleigh: ['snowman', 'rudolph'],
  chimney: ['gingerbread', 'toymaker_elf'],
  final: 'christmas_spirit',
  endless: { sleigh: 'jack_frost', chimney: 'santa_claus' },
} as const

// Only the basic campaign keeps individual best scores. Endless progress
// is a high-water mark so the user document stays small at any depth.
export type Progress = Record<Track, number[]> & { endless: Record<Track, number> }
export const empty: Progress = { sleigh: [], chimney: [], endless: { sleigh: 0, chimney: 0 } }

export function readProgress(data: unknown): Progress {
  const result: Progress = { sleigh: [], chimney: [], endless: { sleigh: 0, chimney: 0 } }
  const saved = data as Progress | undefined
  for (const track of tracks) {
    const scores = saved?.[track]
    if (!Array.isArray(scores)) continue
    for (const n of scores.slice(0, totals[track])) {
      if (!Number.isSafeInteger(n) || n < 1) break
      result[track].push(n)
    }
    const floor = saved?.endless?.[track] ?? 0
    if (result[track].length === totals[track] && Number.isSafeInteger(floor) && floor > 0) {
      result.endless[track] = floor
    }
  }
  return result
}

export function canPlay(scores: Progress, track: Track, level: number, endless = false) {
  if (!Number.isSafeInteger(level) || level < 1) return false
  if (endless) return scores[track].length === totals[track] && level <= scores.endless[track] + 1
  return level <= Math.min(totals[track], scores[track].length + 1)
}

export function rewards(scores: Progress) {
  const ids: string[] = []
  for (const track of tracks) {
    milestones[track].forEach((n, i) => {
      if (scores[track].length >= n) ids.push(rewardIds[track][i])
    })
    if (scores.endless[track] >= endlessTarget) ids.push(rewardIds.endless[track])
  }
  if (scores.sleigh.length + scores.chimney.length === totalBasic) ids.push(rewardIds.final)
  return ids
}

export function recordClear(scores: Progress, track: Track, level: number, moves: number, endless = false) {
  if (!canPlay(scores, track, level, endless) || !Number.isSafeInteger(moves) || moves <= 0) {
    throw new Error('Invalid Christmas level or score')
  }
  let progress = scores
  if (endless) {
    if (level > scores.endless[track]) {
      progress = { ...scores, endless: { ...scores.endless, [track]: level } }
    }
  } else if (moves < (scores[track][level - 1] ?? Infinity)) {
    const next = [...scores[track]]
    next[level - 1] = moves
    progress = { ...scores, [track]: next }
  }
  const previous = rewards(scores)
  return { progress, earned: rewards(progress).filter(id => !previous.includes(id)) }
}
