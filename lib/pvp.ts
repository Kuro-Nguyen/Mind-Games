export type GameResult = 'victory' | 'defeat' | 'draw' | null
export type Difficulty = 'Easy' | 'Medium' | 'Hard' | 'Extreme'
export interface RoundScores {
  format: number
  gamesSequence: string[]
  currentRound: number
  scores: Record<string, number>
  readyForNext: Record<string, boolean>
  rematch: Record<string, boolean>
  selectedGames?: string[]
}
export interface Participant {
  displayName: string
  photoURL?: string
  online: boolean
  disconnectedAt?: number
  isReady?: boolean
  readyForNext?: boolean
  wantsRematch?: boolean
  event?: string | null
}
export type Board = { gameType: string; timeLimit: number }
export interface RoundEnd {
  round: number
  winner: string | null
  reason: 'solved' | 'timeout' | 'disconnect'
  endedAt: number
}
export interface MatchRoom {
  metadata: { status: 'waiting' | 'playing' | 'finished' | 'draw'; hostId: string; difficulty: Difficulty; gameType: string; timeLimit: number }
  players: Record<string, Participant>
  state: {
    seed: Board
    startedAt: number
    roundScores: RoundScores
    result?: RoundEnd
    winnerId?: string | null
    finishedAt?: number
  }
}

export const RECONNECT_MS = 30_000
export const COUNTDOWN_MS = 3_000

export function clockAt(state: MatchRoom['state'], now: number) {
  const start = state.startedAt + COUNTDOWN_MS
  const at = state.result?.endedAt ?? state.finishedAt ?? now
  const elapsed = Math.max(0, Math.floor((at - start) / 1000))
  const limit = state.seed.timeLimit ?? 600
  return {
    countdown: at < start ? Math.ceil((start - at) / 1000) : null,
    secondsLeft: limit === 0 ? Infinity : Math.max(0, limit - elapsed),
    elapsed,
  }
}

export function resultFor(winner: string | null | undefined, uid: string): GameResult {
  return !winner ? 'draw' : winner === uid ? 'victory' : 'defeat'
}

export function opponentOf(room: MatchRoom, uid: string) {
  const roster = room.state.roundScores.scores
  if (!Object.hasOwn(roster, uid)) return
  return Object.keys(roster).find(id => id !== uid)
}

// Pure transitions run on the freshest snapshot on each RTDB transaction retry.
export function settleRound(room: MatchRoom, round: number, uid: string, reason: RoundEnd['reason'], now: number): MatchRoom | undefined {
  const { state, metadata } = room
  if (metadata.status !== 'playing' || state.roundScores.currentRound !== round) return
  const rival = opponentOf(room, uid)
  if (!rival || !room.players[uid]?.online) return
  const opponent = room.players[rival]
  if (reason === 'disconnect') {
    if (!opponent || opponent.online !== false || !opponent.disconnectedAt || now < opponent.disconnectedAt + RECONNECT_MS) return
  } else if (state.result || clockAt(state, now).countdown !== null) return
  const timedOut = clockAt(state, now).secondsLeft === 0
  if (reason === 'timeout' && !timedOut) return
  if (reason === 'solved' && timedOut) reason = 'timeout'
  const rs = state.roundScores
  const scores = { ...rs.scores }
  const winner = reason === 'timeout' ? null : uid
  if (winner && !state.result) scores[uid]++
  const over = reason === 'disconnect' || round >= rs.format || Math.max(scores[uid], scores[rival]) > rs.format / 2
  const leader = scores[uid] === scores[rival] ? null : scores[uid] > scores[rival] ? uid : rival
  const winnerId = reason === 'disconnect' ? uid : leader
  return {
    ...room,
    metadata: { ...metadata, status: over ? (winnerId ? 'finished' : 'draw') : 'playing' },
    state: {
      ...state, roundScores: { ...rs, scores },
      result: state.result ?? { round, winner, endedAt: now, reason },
      ...(over ? { finishedAt: now, winnerId } : {}),
    },
  }
}

export function advanceRound(room: MatchRoom, round: number, seed: Board, now: number): MatchRoom | undefined {
  const { state, metadata, players } = room
  const rs = state.roundScores
  if (metadata.status !== 'playing' || !state.result || state.result.round !== round ||
      rs.currentRound !== round || round >= rs.format || rs.gamesSequence[round] !== seed.gameType) return
  const ids = Object.keys(rs.scores)
  if (ids.length !== 2 || !ids.every(id => players[id]?.readyForNext && players[id].online)) return
  const nextPlayers = { ...players }
  for (const id of ids) nextPlayers[id] = { ...players[id], readyForNext: false, event: null }
  return {
    ...room, metadata: { ...metadata, gameType: seed.gameType }, players: nextPlayers,
    state: { seed, startedAt: now, roundScores: { ...rs, currentRound: round + 1, readyForNext: {} } },
  }
}
