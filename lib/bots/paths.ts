import { canPour, checkWaterSortWin, pour, type WaterSortState } from '../watersort'
import { checkShiftMazeWin, shiftGrid, type ShiftMazeState } from '../shift-maze'
import { type Move, play } from './moves'
import type { Bot } from './roster'

export function solveWater({ tubes, capacity }: WaterSortState, bot: Bot) {
  const seen = new Map<string, number>()
  const moves: Move[] = []
  const uniform = (tube: string[]) => tube.every(color => color === tube[0])
  function visit(board: string[][]): boolean {
    if (checkWaterSortWin(board, capacity)) return true
    if (moves.length > tubes.length * 6 || seen.size > 16000) return false
    const key = board.map(t => t.join('')).sort().join('|')
    if ((seen.get(key) ?? Infinity) <= moves.length) return false
    seen.set(key, moves.length)
    const options = []
    for (const [i, from] of board.entries()) {
      if (!from.length || (uniform(from) && from.length === capacity)) continue
      let triedEmpty = false
      for (const [j, to] of board.entries()) {
        if (i === j || !canPour(from, to, capacity)) continue
        if (!to.length && (triedEmpty || uniform(from))) continue
        if (!to.length) triedEmpty = true
        const { newSource, newDest } = pour(from, to, capacity)
        const rank = (to.length ? 4 : 0) + (newSource.length ? 0 : 2)
          + (uniform(newDest) && newDest.length === capacity ? 5 : 0) + Math.random() * (5 - bot.depth)
        options.push({ i, j, newSource, newDest, rank })
      }
    }
    for (const move of options.sort((a, b) => b.rank - a.rank)) {
      const next = board.slice()
      next[move.i] = move.newSource
      next[move.j] = move.newDest
      moves.push(play(move.i, move.j))
      if (visit(next)) return true
      moves.pop()
    }
    return false
  }
  return visit(tubes) ? moves : []
}

// Rank a shifted board by how close its connected component is to each exit.
function evaluate(state: ShiftMazeState, start: number, exits: number[]) {
  const { rows, cols, grid } = state
  const connected = new Set([start])
  const distances = exits.map(() => rows + cols)
  for (const at of connected) {
    const r = Math.floor(at / cols), c = at % cols
    exits.forEach((end, i) => {
      distances[i] = Math.min(distances[i], Math.abs(r - Math.floor(end / cols)) + Math.abs(c - end % cols))
    })
    const cell = grid[r][c]
    if (cell.top && grid[r - 1]?.[c].bottom) connected.add(at - cols)
    if (cell.bottom && grid[r + 1]?.[c].top) connected.add(at + cols)
    if (cell.left && grid[r][c - 1]?.right) connected.add(at - 1)
    if (cell.right && grid[r][c + 1]?.left) connected.add(at + 1)
  }
  return distances.reduce((score, d) => score + (d ? -d * 2 : 10), connected.size)
}

export function solveShift(initial: ShiftMazeState, bot: Bot, route: Move[] = []) {
  if (checkShiftMazeWin(initial)) return []
  const { rows, cols } = initial
  const cells = initial.grid.flat()
  const start = cells.findIndex(c => c.isStart)
  const exits = cells.flatMap((c, i) => c.isEnd ? [i] : [])
  const seen = new Set<string>()
  let frontier = [{ state: initial, moves: [] as Move[], rank: 0 }]
  // Bounded beam search. Never read the original coordinates encoded in tile IDs.
  for (let depth = 0; depth < 5 + bot.depth * 2; depth++) {
    const next: typeof frontier = []
    for (const candidate of frontier) {
      for (let i = 0; i < rows + cols; i++) for (const direction of [-1, 1] as const) {
        const state = shiftGrid(candidate.state, i < rows ? 'row' : 'col', i < rows ? i : i - rows, direction)
        const key = state.grid.map(row => row.map(c => String.fromCharCode(
          +c.top + 2 * +c.right + 4 * +c.bottom + 8 * +c.left)).join('')).join('')
        if (seen.has(key)) continue
        seen.add(key)
        const moves = [...candidate.moves, play(i, direction)]
        if (checkShiftMazeWin(state)) return moves
        const rank = evaluate(state, start, exits) + Math.random() * (5 - bot.depth)
        next.push({ state, moves, rank })
      }
    }
    frontier = next.sort((a, b) => b.rank - a.rank).slice(0, 16 + 10 * bot.depth)
  }
  // If the search is too broad, use the inverse scramble as an upper bound.
  // Try removing detours and validate the resulting sequence with the engine.
  function replay(moves: Move[]) {
    let state = initial
    for (const [i, { target, value }] of moves.entries()) {
      state = shiftGrid(state, target < rows ? 'row' : 'col', target < rows ? target : target - rows, value === 1 ? 1 : -1)
      if (checkShiftMazeWin(state)) return moves.slice(0, i + 1)
    }
  }
  let best = replay(route)
  if (!best) return []
  for (let span = bot.depth + 1; span > 0; span--) {
    for (let i = 0; i + span <= best.length; i++) {
      const shorter = replay([...best.slice(0, i), ...best.slice(i + span)])
      if (shorter) best = shorter
    }
  }
  return best
}
