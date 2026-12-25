import { checkWinCondition, flagCell, revealCell, type MinesweeperBoard } from '../minesweeper'
import { checkGlyphMatchWin, glyphsMatch, type GlyphMatchState, type Glyph } from '../glyph-match'
import { checkFogLabyrinthWin, movePlayer, type FogCellType, type FogState } from '../fog-labyrinth'
import { type Move, play } from './moves'
import type { Bot } from './roster'

function pick<T>(items: T[]) {
  return items[Math.floor(Math.random() * items.length)]
}

// The decision function receives only the numbered squares and flags on display.
const HIDDEN = -1, FLAG = -2
function chooseMineAction(view: number[][], bot: Bot) {
  const width = view[0].length
  const safe = new Set<number>(), flags = new Set<number>()
  const hidden: number[] = []
  const risks = new Map<number, number>()
  const clues: { cells: number[], count: number }[] = []
  view.forEach((row, r) => row.forEach((value, c) => {
    if (value === HIDDEN) hidden.push(r * width + c)
    if (value < 0) return
    let count = value
    const cells = []
    for (let y = r - 1; y <= r + 1; y++) for (let x = c - 1; x <= c + 1; x++) {
      if (view[y]?.[x] === HIDDEN) cells.push(y * width + x)
      if (view[y]?.[x] === FLAG) count--
    }
    if (cells.length) clues.push({ cells, count })
  }))
  function deduce(cells: number[], count: number) {
    for (const id of cells) {
      if (count === 0) safe.add(id)
      else if (count === cells.length) flags.add(id)
      else risks.set(id, Math.max(risks.get(id) ?? 0, count / cells.length))
    }
  }
  for (const clue of clues) deduce(clue.cells, clue.count)
  if (bot.depth >= 3 && !safe.size && !flags.size) {
    for (const a of clues) for (const b of clues) {
      if (a.cells.length < b.cells.length && a.cells.every(id => b.cells.includes(id))) {
        deduce(b.cells.filter(id => !a.cells.includes(id)), b.count - a.count)
      }
    }
  }
  if (!hidden.length) return
  if (Math.random() < bot.mistake * .35) return play(pick(hidden))
  if (safe.size) return play(pick([...safe]))
  if (flags.size) return { action: 'flag', target: pick([...flags]) } as Move
  if (bot.depth === 1) return play(pick(hidden))
  const risk = (id: number) => risks.get(id) ?? .25
  const min = Math.min(...hidden.map(risk))
  return play(pick(hidden.filter(id => risk(id) <= min + (4 - bot.depth) * .04)))
}

export function solveMines(board: MinesweeperBoard, mines: number, bot: Bot) {
  const moves: Move[] = [], w = board[0].length
  const goal = board.length * w - mines
  while (!checkWinCondition(board)) {
    const view = board.map(row => row.map(cell =>
      cell.isFlagged ? FLAG : cell.isRevealed ? cell.adjacentMines : HIDDEN))
    const move = chooseMineAction(view, bot)
    if (!move || moves.length >= board.length * w) return []
    const r = Math.floor(move.target / w), c = move.target % w
    if (move.action === 'flag') board = flagCell(board, r, c)
    else {
      const result = revealCell(board, r, c)
      board = result.board
      if (result.hitMine) {
        board[r][c].isFlagged = true
        move.action = 'mine'
      }
    }
    move.progress = board.flat().filter(cell => cell.isRevealed && !cell.isFlagged).length / goal
    moves.push(move)
  }
  return moves
}

export function solveGlyphs(state: GlyphMatchState, bot: Bot) {
  const moves: Move[] = []
  const remaining = new Set(state.cards.keys())
  const seen = new Set<number>()
  const memory = new Map<number, Glyph[]>()
  const capacity = Math.max(2, Math.floor(state.cards.length * bot.memory))
  const recall = (id: number) => [...memory.keys()].find(i =>
    i !== id && glyphsMatch(memory.get(i)!, memory.get(id)!))
  const flip = (id: number) => {
    // Card faces are only read after choosing the position, never by pair ID.
    seen.add(id)
    const face = state.cards[id].glyphs
    memory.delete(id)
    memory.set(id, face)
    if (memory.size > capacity) memory.delete(memory.keys().next().value!)
    return face
  }
  function explore(except = -1) {
    const pool = [...remaining].filter(i => i !== except)
    const unknown = pool.filter(i => !seen.has(i))
    return pick(unknown.length ? unknown : pool)
  }
  while (remaining.size && moves.length < 320) {
    const known = [...memory.keys()].find(i => recall(i) !== undefined)
    const a = known !== undefined && Math.random() > bot.mistake ? known : explore()
    const first = flip(a)
    const b = (Math.random() < bot.mistake ? undefined : recall(a)) ?? explore(a)
    const second = flip(b)
    const match = glyphsMatch(first, second)
    if (match) {
      for (const i of [a, b]) {
        state.cards[i].isMatched = true
        remaining.delete(i)
        memory.delete(i)
      }
    }
    moves.push({ target: a, value: b, action: match ? 'match' : 'miss',
      progress: 1 - remaining.size / state.cards.length })
  }
  return checkGlyphMatchWin(state) ? moves : []
}

const directions = [
  ['up', -1, 0], ['left', 0, -1], ['right', 0, 1], ['down', 1, 0],
] as const

export function exploreFog(state: FogState, bot: Bot) {
  const moves: Move[] = []
  const visited = new Set<number>(), known = new Map<number, FogCellType>()
  const jumps = new Map<number, number>()
  const { rows, cols } = state
  const index = (r: number, c: number) => r * cols + c

  while (!checkFogLabyrinthWin(state) && moves.length < rows * cols * 8) {
    const { r, c } = state.player
    const here = index(r, c)
    visited.add(here)
    // Reveal exactly the same 3x3 window as the human board.
    for (let y = r - 1; y <= r + 1; y++) for (let x = c - 1; x <= c + 1; x++) {
      const tile = state.grid[y]?.[x]
      if (tile) known.set(index(y, x), tile.type)
    }
    // Walk to the nearest unvisited tile using only observed passages.
    const queue = [{ at: here, first: -1 }]
    const reachable = new Set([here])
    let choice = -1
    for (const item of queue) {
      const y = Math.floor(item.at / cols), x = item.at % cols
      for (const [d, [, dy, dx]] of directions.entries()) {
        if (x + dx < 0 || x + dx >= cols) continue
        const next = index(y + dy, x + dx)
        const tile = known.get(next)
        if (!tile || tile === 'wall' || (tile === 'door' && !state.inventory.keys)) continue
        const landing = jumps.get(next) ?? next
        const first = item.first < 0 ? d : item.first
        if (tile === 'exit' || !visited.has(landing) || (tile === 'wormhole' && !jumps.has(next))) {
          choice = first
          break
        }
        if (!reachable.has(landing)) {
          reachable.add(landing)
          queue.push({ at: landing, first })
        }
      }
      if (choice >= 0) break
    }
    if (choice < 0) return []
    if (Math.random() < bot.mistake) {
      const alternatives = directions.flatMap(([, dy, dx], i) =>
        visited.has(index(r + dy, c + dx)) && known.get(index(r + dy, c + dx)) === 'path' ? [i] : [])
      if (alternatives.length) choice = pick(alternatives)
    }
    const [dir, dy, dx] = directions[choice]
    const to = index(r + dy, c + dx)
    const next = movePlayer(state, dir)
    if (next === state) return []
    if (known.get(to) === 'wormhole') jumps.set(to, index(next.player.r, next.player.c))
    moves.push({ action: 'walk', target: here, value: choice })
    state = next
  }
  return checkFogLabyrinthWin(state) ? moves : []
}
