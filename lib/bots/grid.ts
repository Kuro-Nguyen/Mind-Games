import {
  buildGridPuzzle, gridWon, inspectNetwork, moveGrid,
  type GridGame, type GridState, type Move, type Network,
} from '../grid-puzzles'
import { bots, type Bot, type Settings } from './roster'
import type { Tick } from './round'

// Seconds of work per decision for Micky, from Easy through Extreme.
// Longer rows and overlapping rotations require more planning than a tap.
// Opponent and puzzle difficulty are independent, as in the other races.
const secondsPerMove: Record<GridGame, readonly [number, number, number, number]> = {
  flip:         [4.6, 7, 11, 13],
  fold:         [6.5, 9, 13, 17],
  twiddle:      [5.5, 9, 15, 18],
  'grid-shift': [6, 10, 16, 18],
  untangle:     [7, 8, 14, 16],
}

// On the dense 5×5 board, test the knots that would remove the most
// slack first. This avoids a full intersection check for all 24 candidates.
function knotsToTry(state: Network, slot: number, depth: number) {
  const { board, n } = state
  const nodes = board.map((_, node) => node)
  if (n < 5) return nodes
  const length = (a: number, b: number) =>
    (a % n - b % n) ** 2 + (Math.floor(a / n) - Math.floor(b / n)) ** 2
  const gain = board.map(() => 0)
  for (const [u, v] of state.edges) {
    const current = length(board[u], board[v])
    gain[u] += current - length(slot, board[v])
    gain[v] += current - length(slot, board[u])
  }
  return nodes.sort((a, b) => gain[b] - gain[a]).slice(0, 4 + depth)
}

function* choices(state: GridState, depth: number): Generator<Move> {
  const { gameType: kind, n } = state
  switch (kind) {
    case 'flip':
      for (let cell = 0; cell < n * n; cell++) yield { kind, cell }
      break
    case 'fold':
      for (let crease = 1; crease < n; crease++) {
        yield { kind, axis: 'row', crease }
        yield { kind, axis: 'column', crease }
      }
      break
    case 'twiddle':
      for (let pivot = 0; pivot < n * (n - 1); pivot++) {
        if (pivot % n === n - 1) continue
        yield { kind, pivot, turn: 1 }
        yield { kind, pivot, turn: -1 }
      }
      break
    case 'grid-shift':
      for (let index = 0; index < n; index++) {
        for (const turn of [-1, 1] as const) {
          yield { kind, axis: 'row', index, turn }
          yield { kind, axis: 'column', index, turn }
        }
      }
      break
    case 'untangle':
      for (let slot = 0; slot < n * n; slot++) {
        if (state.board.includes(slot)) continue
        for (const node of knotsToTry(state, slot, depth)) yield { kind, slot, node }
      }
  }
}

function remaining(state: GridState) {
  if (state.gameType === 'untangle') {
    const { lines, knots, marks } = inspectNetwork(state)
    return lines.size + knots.size * 2 + marks.length
  }
  const { n, board, goal, gameType } = state
  if (gameType === 'flip' || gameType === 'fold') {
    return board.reduce((sum, cell, i) => sum + Number(cell !== goal[i]), 0)
  }
  const distance = (a: number, b: number) => {
    const d = Math.abs(a - b)
    return gameType === 'grid-shift' ? Math.min(d, n - d) : d
  }
  return board.reduce((sum, tile, i) => sum + distance(i % n, (tile - 1) % n)
    + distance(Math.floor(i / n), Math.floor((tile - 1) / n)), 0)
}

// Search from the player's actual position. Stronger opponents retain more
// alternatives. Cap the work even on a 5×5 network with many intersections.
// A verified construction route supplies an upper bound if search runs out.
export function planGrid(initial: GridState, bot: Bot, construction: Move[]) {
  let frontier = [{ state: initial, moves: [] as Move[], cost: remaining(initial) }]
  if (frontier[0].cost === 0) return []
  const seen = new Set([initial.board.join(',')])
  const dense = initial.gameType === 'untangle' && initial.n === 5
  const width = 2 + bot.depth * (dense ? 1 : 3)
  const limit = Math.min(construction.length || Infinity, 2 + bot.depth * 3)
  for (let depth = 0; depth < limit; depth++) {
    const next: typeof frontier = []
    for (const { state, moves } of frontier) {
      for (const move of choices(state, bot.depth)) {
        const after = moveGrid(state, move)
        const key = after.board.join(',')
        if (seen.has(key)) continue
        seen.add(key)
        const cost = remaining(after)
        if (cost === 0 && gridWon(after)) return [...moves, move]
        next.push({ state: after, moves: [...moves, move], cost })
      }
    }
    frontier = next.sort((a, b) => a.cost - b.cost).slice(0, width)
    if (!frontier.length) break
  }

  let state = initial
  for (const [i, move] of construction.entries()) {
    const next = moveGrid(state, move)
    if (next === state) return []
    if (gridWon(next)) return construction.slice(0, i + 1)
    state = next
  }
  return []
}

const level = { Easy: 0, Medium: 1, Hard: 2, Extreme: 3 } as const

export function gridTimeline(
  initial: GridState, moves: Move[], bot: Bot, difficulty: Settings['difficulty'], rng = Math.random,
) {
  const game = initial.gameType
  const rank = level[difficulty]
  const [min, max] = bot.pace
  // Soften the top two opponents on big boards, where reversing the
  // scramble is considerably harder for a person than for the worker.
  const relativePace = (min + max) / (bots.micky.pace[0] + bots.micky.pace[1])
  const pace = .14 + .86 * relativePace
  const seconds = secondsPerMove[game][rank] * pace
  const ticks: Tick[] = [{ at: 0, percent: 0, action: 'think', count: 0 }]
  let at = Math.round(1000 * (2 + rank * 2) * pace)
  let state = initial
  let cost = remaining(state)
  for (const [i, move] of moves.entries()) {
    const next = moveGrid(state, move)
    if (next === state || move.kind !== game) throw new Error('Illegal bot move')
    const nextCost = remaining(next)
    // A temporary setback or a change in direction takes longer to read.
    const prev = moves[i - 1]
    const switchAxis = prev && 'axis' in prev && 'axis' in move && prev.axis !== move.axis
    const effort = nextCost >= cost ? 1.22 : switchAxis ? 1.10 : 1
    const work = Math.round(seconds * 1000 * effort * (.8 + .4 * rng()))
    const percent = ticks[ticks.length - 1].percent
    if (i > 0 && work > 4500) {
      ticks.push({ at: at + 1200, percent, action: 'think', count: i })
    }
    at += work
    if (rng() < bot.mistake * effort) {
      ticks.push({ at, percent, action: 'revise', count: i })
      at += Math.round(work * (.45 + .4 * rng()))
    }
    ticks.push({ at, percent: Math.floor(100 * (i + 1) / moves.length), action: game, count: i + 1 })
    state = next
    cost = nextCost
    if (gridWon(state)) {
      if (i + 1 !== moves.length) throw new Error('Bot moved after winning')
      return ticks
    }
  }
  throw new Error('Bot did not finish')
}

export function prepareGridRound(game: GridGame, difficulty: Settings['difficulty'], bot: Bot) {
  const { state, solution } = buildGridPuzzle(game, difficulty)
  const moves = planGrid(state, bot, solution)
  return { board: state, ticks: gridTimeline(state, moves, bot, difficulty) }
}
