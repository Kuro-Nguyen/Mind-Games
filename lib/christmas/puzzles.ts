export type Stage = readonly string[]
export const directions = ['up', 'right', 'down', 'left'] as const
export type Direction = typeof directions[number]
export const delta: Record<Direction, [number, number]> = {
  up: [0, -1], right: [1, 0], down: [0, 1], left: [-1, 0],
}

export interface Puzzle<State, Move> {
  start: State
  won: (state: State) => boolean
  key: (state: State) => string
  moves: (state: State) => Move[]
  apply: (state: State, move: Move) => State | null
}

// Unit-cost edges. A whole drag counts once, as does one roll of the box.
export function shortest<State, Move>(game: Puzzle<State, Move>, from: State = game.start): Move[] | null {
  const queue = [{ state: from, parent: -1, move: null as Move | null }]
  const seen = new Set([game.key(from)])
  for (let i = 0; i < queue.length; i++) {
    const { state } = queue[i]
    if (game.won(state)) {
      const route: Move[] = []
      for (let j = i; j > 0; j = queue[j].parent) route.push(queue[j].move!)
      return route.reverse()
    }
    for (const move of game.moves(state)) {
      const next = game.apply(state, move)
      if (!next) continue
      const key = game.key(next)
      if (seen.has(key)) continue
      seen.add(key)
      queue.push({ state: next, parent: i, move })
    }
  }
  return null
}

export type IceBlock = { id: string, x: number, y: number, vertical: boolean, length: number }
export type IceState = IceBlock[]
export type Slide = { id: string, by: number }

export function slideRange(blocks: IceState, block: IceBlock, width: number) {
  const axis = block.vertical ? 'y' : 'x'
  const cross = block.vertical ? 'x' : 'y'
  let min = 0, max = width
  for (const other of blocks) {
    if (other.id === block.id || block[cross] < other[cross]) continue
    const parallel = other.vertical === block.vertical
    if (block[cross] >= other[cross] + (parallel ? 1 : other.length)) continue
    if (other[axis] < block[axis]) min = Math.max(min, other[axis] + (parallel ? other.length : 1))
    else max = Math.min(max, other[axis])
  }
  return [min - block[axis], max - block[axis] - block.length] as const
}

export function sleighPuzzle(stage: Stage): Puzzle<IceState, Slide> {
  const width = stage[0].length
  const blocks = new Map<string, IceBlock>()
  stage.forEach((row, y) => [...row].forEach((id, x) => {
    if (id === '.') return
    const piece = blocks.get(id)
    if (piece) piece.length++
    else blocks.set(id, { id, x, y, length: 1, vertical: stage[y+1]?.[x] === id })
  }))
  return {
    start: [...blocks.values()],
    key: state => state.map(b => b.vertical ? b.y : b.x).join(''),
    won: state => state.some(b => b.id === 'S' && b.x + b.length === width),
    moves: state => state.flatMap(block => {
      const [min, max] = slideRange(state, block, width)
      const moves = []
      for (let by = min; by <= max; by++) if (by) moves.push({ id: block.id, by })
      return moves
    }),
    apply(state, { id, by }) {
      const block = state.find(b => b.id === id)
      if (!block || !Number.isInteger(by) || !by) return null
      const [min, max] = slideRange(state, block, width)
      if (by < min || by > max) return null
      const axis = block.vertical ? 'y' : 'x'
      return state.map(b => b.id === id ? { ...block, [axis]: block[axis] + by } : b)
    },
  }
}

export interface Parcel {
  x: number
  y: number
  pose: 'tall' | 'wide' | 'flat'
  stars: number
}

export function size(p: Parcel): [number, number, number] {
  return [p.pose === 'wide' ? 2 : 1, p.pose === 'flat' ? 2 : 1, p.pose === 'tall' ? 2 : 1]
}

export function tip(piece: Parcel, dir: Direction): Parcel {
  const [dx, dy] = delta[dir]
  const [w, d, h] = size(piece)
  const x = piece.x + (dx < 0 ? -h : dx * w)
  const y = piece.y + (dy < 0 ? -h : dy * d)
  const pose = piece.pose === 'tall' ? (dx ? 'wide' : 'flat') :
    (dx ? w : d) === 2 ? 'tall' : piece.pose
  return { x, y, pose, stars: piece.stars }
}

// S = starting gift, C = chimney, # = roof, * = star, ~ = thin skylight.
export function chimneyPuzzle(stage: Stage) {
  const stars = new Map<string, number>()
  const start: Parcel = { x: 0, y: 0, pose: 'tall', stars: 0 }
  stage.forEach((row, y) => [...row].forEach((tile, x) => {
    if (tile === 'S') Object.assign(start, { x, y })
    if (tile === '*') stars.set(x + ',' + y, 1 << stars.size)
  }))
  const full = (1 << stars.size) - 1
  function attempt(state: Parcel, dir: Direction) {
    const next = tip(state, dir)
    const [w, d] = size(next)
    for (let y = next.y; y < next.y + d; y++) for (let x = next.x; x < next.x + w; x++) {
      const tile = stage[y]?.[x]
      if (!tile || tile === '.') return 'edge' as const
      if (tile === '~' && next.pose === 'tall') return 'thin' as const
      if (tile === 'C' && next.pose === 'tall' && next.stars !== full) return 'stars' as const
      next.stars |= stars.get(x + ',' + y) ?? 0
    }
    return next
  }
  const game: Puzzle<Parcel, Direction> = {
    start,
    won: p => stage[p.y][p.x] === 'C' && p.pose === 'tall' && p.stars === full,
    key: p => [p.x, p.y, p.pose, p.stars].join(','),
    moves: () => [...directions],
    apply(p, dir) {
      const result = attempt(p, dir)
      return typeof result === 'string' ? null : result
    },
  }
  return { ...game, stars, attempt }
}
