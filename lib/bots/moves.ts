// Only timing and public counters cross into the match UI. The worker keeps
// the actual moves private so the running progress bar never gives hints.
export type Move = {
  action: 'play' | 'mine' | 'miss' | 'match' | 'turn' | 'walk' | 'flag'
  target: number
  value?: number
  progress?: number
}

export function play(target: number, value?: number): Move {
  return { action: 'play', target, value }
}
