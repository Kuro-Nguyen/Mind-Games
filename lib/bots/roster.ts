export const bots = {
  nemo:      { name: 'Nemo',      rank: 'easy',    color: '#28aa83', tag: 'first_contact',   pace: [3, 6],     mistake: .20, memory: .40, depth: 1 },
  micky:     { name: 'Micky',     rank: 'medium',  color: '#378dee', tag: 'machine_breaker', pace: [1.8, 3.5], mistake: .10, memory: .65, depth: 2 },
  rachael:   { name: 'Rachael',   rank: 'hard',    color: '#9961de', tag: 'cyber_hunter',    pace: [1.2, 2.4], mistake: .06, memory: .84, depth: 3 },
  alphamind: { name: 'AlphaMind', rank: 'extreme', color: '#e04c56', tag: 'singularity',     pace: [.7, 1.5],  mistake: .03, memory: .94, depth: 4 },
} as const

export type BotId = keyof typeof bots
export type Bot = typeof bots[BotId]
export const botIds = Object.keys(bots) as BotId[]
export const WINS_FOR_TAG = 5

export interface Settings {
  bot: BotId
  game: string
  difficulty: 'Easy' | 'Medium' | 'Hard' | 'Extreme'
  format: 1 | 3 | 5
  limit: number
}

export type Outcome = 'win' | 'loss' | 'draw'
export type Score = { player: number, bot: number, rounds: number }
export const initialScore: Score = { player: 0, bot: 0, rounds: 0 }

export function scoreRound(score: Score, result: Outcome, format: Settings['format']) {
  const player = score.player + Number(result === 'win')
  const bot = score.bot + Number(result === 'loss')
  const rounds = score.rounds + 1
  const finished = rounds >= format || Math.max(player, bot) > format / 2
  const match: Outcome | null = !finished ? null : player === bot ? 'draw' : player > bot ? 'win' : 'loss'
  return { score: { player, bot, rounds }, match }
}
