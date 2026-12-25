import { type PipesState, checkPipesWin, getCurrentConnections, rotatePipe } from '../pipes'
import { type BridgesState, areDirectNeighbors, checkBridgesWin, doBridgesIntersect } from '../bridges'
import { Constraints, range } from './constraints'
import { type Move, play } from './moves'

export function solvePipes(state: PipesState) {
  const s = new Constraints()
  const { width, height } = state
  const choices = state.grid.map((row, r) => row.map((start, c) => {
    let cell = start
    const seen = new Set<string>()
    const turns = []
    for (let n = 0; n < 4; n++, cell = rotatePipe(cell)) {
      const ends = getCurrentConnections(cell)
      if ((!r && ends.top) || (!c && ends.left) || (r === height - 1 && ends.bottom) ||
          (c === width - 1 && ends.right)) continue
      const key = JSON.stringify(ends)
      if (seen.has(key)) continue
      seen.add(key)
      turns.push({ id: s.variable(), ends, cell, n })
    }
    s.count(turns.map(x => x.id))
    return turns
  }))
  // For each shared edge both pipes must face it, or neither may face it.
  choices.forEach((row, r) => row.forEach((options, c) => {
    if (c > 0) s.count([...options.filter(o => o.ends.left), ...row[c - 1].filter(o => !o.ends.right)].map(o => o.id))
    if (r > 0) s.count([...options.filter(o => o.ends.top), ...choices[r - 1][c].filter(o => !o.ends.bottom)].map(o => o.id))
  }))
  const moves: Move[] = []
  s.solve(chosen => {
    const steps: Move[] = []
    const grid = choices.map((row, r) => row.map((options, c) => {
      const pick = options.find(o => chosen.has(o.id))!
      for (let i = 0; i < pick.n; i++) steps.push({ action: 'turn', target: r * width + c })
      return pick.cell
    }))
    if (!checkPipesWin({ ...state, grid })) return false
    moves.push(...steps)
    return true
  })
  return moves
}

export function solveBridges(state: BridgesState) {
  const s = new Constraints()
  const { islands } = state
  const slots = islands.map(() => [] as number[])
  const edges = islands.flatMap((a, i) => islands.flatMap((b, j) => {
    if (j <= i || !areDirectNeighbors(state, i, j)) return []
    const first = s.variable(), second = s.variable()
    s.count([-first, second], 0, 1)
    slots[i].push(first, second)
    slots[j].push(first, second)
    return [{ i, j, first, second, r1: a.row, c1: a.col, r2: b.row, c2: b.col }]
  }))
  for (const [i, edge] of edges.entries()) {
    for (const other of edges.slice(0, i)) {
      if (doBridgesIntersect(edge, other)) s.count([edge.first, other.first], 0, 1)
    }
  }
  islands.forEach((island, i) => s.count(slots[i], island.value))
  let moves: Move[] = []
  s.solve(chosen => {
    const connections = edges.filter(e => chosen.has(e.first)).map(e => ({
      fromIdx: e.i, toIdx: e.j, count: chosen.has(e.second) ? 2 as const : 1 as const,
    }))
    if (!checkBridgesWin({ ...state, connections })) return false
    moves = connections.flatMap(e => range(e.count).map(() => play(e.fromIdx, e.toIdx)))
    return true
  })
  return moves
}
