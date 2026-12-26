// Each board is plain data for RTDB. Only the host generates a PvP board.
// Moves always return a new snapshot, or the same state for invalid input.
export const GRID_GAMES = ['flip', 'fold', 'twiddle', 'grid-shift', 'untangle'] as const
export type GridGame = typeof GRID_GAMES[number]
export const isGridGame = (id: string): id is GridGame => GRID_GAMES.some(game => game === id)
export type Axis = 'row' | 'column'
export type Edge = [number, number]
export type Move =
  | { kind: 'flip', cell: number }
  | { kind: 'fold', axis: Axis, crease: number }
  | { kind: 'twiddle', pivot: number, turn: 1 | -1 }
  | { kind: 'grid-shift', axis: Axis, index: number, turn: 1 | -1 }
  | { kind: 'untangle', node: number, slot: number }

interface BaseState {
  n: number
  board: number[]
  initial: number[]
  steps: number
}
export type Network = BaseState & { gameType: 'untangle', edges: Edge[] }
export type GridState = Network | (BaseState & { gameType: Exclude<GridGame, 'untangle'>, goal: number[] })

const indices = (n: number) => Array.from({ length: n }, (_, i) => i)
const valid = (i: number, n: number) => Number.isInteger(i) && i >= 0 && i < n
const equal = (a: number[], b: number[]) => a.length === b.length && a.every((v, i) => v === b[i])

export function lane(n: number, axis: Axis, i: number) {
  return indices(n).map(j => axis === 'row' ? i*n+j : j*n+i)
}

export function crossCells(n: number, i: number) {
  return [i, i-n, i+n, ...(i%n ? [i-1] : []), ...(i%n < n-1 ? [i+1] : [])]
    .filter(k => valid(k, n*n))
}

// The entire prefix folds over the seam, but ink only transfers inside the sheet.
export function foldPairs(n: number, axis: Axis, crease: number) {
  const pairs: Edge[] = []
  for (let i = Math.max(0, 2*crease-n); i < crease; i++) {
    const target = lane(n, axis, 2*crease-1-i)
    lane(n, axis, i).forEach((source, j) => pairs.push([source, target[j]]))
  }
  return pairs
}

export function moveGrid<T extends GridState>(state: T, move: Move): T {
  const { gameType, n, board } = state
  if (move.kind !== gameType) return state
  const next = board.slice()
  switch (move.kind) {
    case 'untangle':
      if (!valid(move.node, board.length) || !valid(move.slot, n*n) || board.includes(move.slot)) return state
      next[move.node] = move.slot
      break
    case 'flip':
      if (!valid(move.cell, n*n)) return state
      for (const cell of crossCells(n, move.cell)) next[cell] = 1-board[cell]
      break
    case 'fold':
      if (!valid(move.crease-1, n-1)) return state
      for (const [from, to] of foldPairs(n, move.axis, move.crease)) next[to] = board[from]
      break
    case 'twiddle': {
      const i = move.pivot
      if (!valid(i, n*(n-1)) || i%n === n-1) return state
      const ring = [i, i+1, i+n+1, i+n]
      ring.forEach((cell, j) => { next[ring[(j+4+move.turn)%4]] = board[cell] })
      break
    }
    case 'grid-shift': {
      if (!valid(move.index, n)) return state
      const cells = lane(n, move.axis, move.index)
      cells.forEach((cell, j) => { next[cells[(j+n+move.turn)%n]] = board[cell] })
      break
    }
  }
  return equal(board, next) ? state : { ...state, board: next, steps: state.steps+1 }
}

export function point(n: number, slot: number) {
  return { x: slot%n+.5, y: Math.floor(slot/n)+.5 }
}
type Point = ReturnType<typeof point>
function cross(a: Point, b: Point, p: Point) {
  return (b.x-a.x)*(p.y-a.y) - (b.y-a.y)*(p.x-a.x)
}

export function inspectNetwork({ n, board, edges }: Network) {
  const points = board.map(slot => point(n, slot))
  const lines = new Set<number>(), knots = new Set<number>()
  const marks: Point[] = []
  // Each conflict must move at least one of its endpoints. Disjoint
  // conflicts thus give a conservative lower bound for generation.
  const used = new Set<number>()
  let minimum = 0
  function conflict(...nodes: number[]) {
    if (nodes.some(node => used.has(node))) return
    nodes.forEach(node => used.add(node))
    minimum++
  }
  edges.forEach(([u,v], i) => {
    const a = points[u], b = points[v]
    points.forEach((p, k) => {
      if (k === u || k === v || cross(a,b,p) !== 0) return
      if ((p.x-a.x)*(p.x-b.x) + (p.y-a.y)*(p.y-b.y) <= 0) {
        knots.add(k)
        lines.add(i)
        conflict(u,v,k)
      }
    })
    for (let j=0; j<i; j++) {
      const [r,s] = edges[j]
      const c = points[r], d = points[s]
      if (cross(a,b,c)*cross(a,b,d) >= 0 || cross(c,d,a)*cross(c,d,b) >= 0) continue
      const t = cross(c,d,a)/(cross(c,d,a)-cross(c,d,b))
      marks.push({x:a.x+t*(b.x-a.x), y:a.y+t*(b.y-a.y)})
      lines.add(i)
      lines.add(j)
      conflict(u,v,r,s)
    }
  })
  return { lines, knots, marks, minimum }
}

export function gridWon(state: GridState) {
  if (state.gameType !== 'untangle') return equal(state.board, state.goal)
  return new Set(state.board).size === state.board.length && inspectNetwork(state).lines.size === 0
}

type RNG = () => number
function shuffle<T>(values: T[], rng: RNG) {
  const out = values.slice()
  for (let i = out.length-1; i > 0; i--) {
    const j = Math.floor(rng()*(i+1))
    ;[out[i],out[j]] = [out[j],out[i]]
  }
  return out
}

type Tiles = Exclude<GridState,Network>
function tiles(gameType: Tiles['gameType'], n: number, goal: number[]): Tiles {
  return { gameType, n, board: goal, initial: goal, goal, steps: 0 }
}
function ready<T extends GridState>(grid: T, solution: Move[]) {
  return { state: { ...grid, initial: grid.board, steps: 0 }, solution }
}

// In the lights puzzle, the first row forces every press below it. With
// at most six columns we can cheaply check the true minimum, even for 4x4.
export function minimumFlips(board: number[], n: number) {
  let best = Infinity
  for (let mask=0; mask<1<<n; mask++) {
    const b = board.slice()
    let count = 0
    for (let i=0; i<b.length; i++) {
      if (i<n ? mask & (1<<i) : !b[i-n]) {
        for (const cell of crossCells(n,i)) b[cell] ^= 1
        count++
      }
    }
    if (b.every(Boolean)) best = Math.min(best,count)
  }
  return best
}

function lights(level: number, rng: RNG) {
  const n = level+3
  const goal = tiles('flip', n, Array(n*n).fill(1))
  const count = [3,5,8,13][level]
  // 4×4 and 5×5 have dependent switches. Reject shortcuts.
  for (let attempt=0; ; attempt++) {
    const cells = attempt<24 ? shuffle(indices(n*n),rng) : indices(n*n)
    const moves: Move[] = cells.slice(0,count).map(cell => ({ kind:'flip', cell }))
    const grid = moves.reduce((g,m) => moveGrid(g,m),goal)
    if (minimumFlips(grid.board,n) === count || attempt===24) return ready(grid,moves)
  }
}

const axes: Axis[] = ['row','column']
// Folding rows and columns commutes. The first row and first column retain
// a copy of each axis, so we can measure the two distances independently.
function stripFolds(start: number[], depth: number, rng: RNG) {
  const seen = new Set([start.join('')])
  let layer = [{ strip: start, route: [] as number[] }]
  for (let step = 0; step < depth; step++) {
    const next: typeof layer = []
    for (const { strip, route } of layer) {
      for (let crease = 1; crease < strip.length; crease++) {
        const folded = strip.slice()
        for (let j = crease; j < Math.min(2 * crease, strip.length); j++) {
          folded[j] = strip[2 * crease - 1 - j]
        }
        const key = folded.join('')
        if (seen.has(key)) continue
        seen.add(key)
        next.push({ strip: folded, route: [...route, crease] })
      }
    }
    layer = next
  }
  // Avoid flat targets. The starting strips each contain four distinct
  // colours before any repeats, guaranteeing candidates at these depths.
  const varied = layer.filter(({strip}) => new Set(strip).size >= (start.length === 4 ? 2 : 3))
  return varied[Math.floor(rng() * varied.length)].route
}

function paper(level: number, rng: RNG) {
  const n = [4, 4, 6, 8][level]
  const depths = shuffle([[1,1], [1,2], [2,3], [3,4]][level], rng)
  const [rows, cols] = axes.map(() => {
    const a = shuffle(indices(4), rng)
    const b = shuffle(indices(4), rng)
    if (a[3] === b[0]) b.reverse()
    return a.concat(b).slice(0,n)
  })
  const colors = shuffle(indices(4),rng)
  const board = indices(n*n).map(i => colors[(rows[Math.floor(i/n)] + cols[i%n])%4])
  const start = tiles('fold',n,board)
  const route = axes.flatMap((axis, i) =>
    stripFolds(i === 0 ? rows : cols, depths[i], rng)
      .map((crease): Move => ({kind:'fold', axis, crease})))
  const goal = route.reduce((g,m) => moveGrid(g,m),start).board
  return ready({ ...start, goal },route)
}

function numbered(gameType:'twiddle'|'grid-shift', level:number, rng:RNG) {
  const n = (gameType === 'twiddle' ? [3,3,4,5] : [4,4,5,6])[level]
  const goal = tiles(gameType,n,indices(n*n).map(i=>i+1))
  const count = [3,5,8,14][level]
  const options = gameType==='twiddle' ? (n-1)**2 : 2*n
  let best
  let highest = -1
  // A systematic sweep is the final candidate if random turns cancel.
  for (let attempt=0; attempt<=24; attempt++) {
    let grid = goal
    const route: Move[] = []
    let last = -1
    for (let i=0; i<count; i++) {
      let k = Math.floor(rng()*(options-(last<0?0:1)))
      if (last>=0 && k>=last) k++
      if (attempt===24) k = i%options
      last = k
      const turn = attempt===24 || rng()<.5 ? 1 : -1
      const m: Move = gameType==='twiddle'
        ? { kind:gameType, pivot:k+Math.floor(k/(n-1)), turn }
        : { kind:gameType, axis:axes[Math.floor(k/n)], index:k%n, turn }
      grid = moveGrid(grid,m)
      route.unshift({ ...m, turn:turn===1 ? -1 : 1 })
    }
    // A quarter-turn moves four tiles one space. A cyclic shift moves n.
    // The displacement bound rejects accidental near-solved scrambles.
    const distance = (a:number,b:number) => {
      const delta = Math.abs(a-b)
      return gameType==='twiddle' ? delta : Math.min(delta,n-delta)
    }
    const total = grid.board.reduce((sum,x,i) =>
      sum+distance(i%n,(x-1)%n)+distance(Math.floor(i/n),Math.floor((x-1)/n)),0)
    const bound = Math.ceil(total/(gameType==='twiddle'?4:n))
    if (bound>highest) {
      highest = bound
      best = ready(grid, route)
    }
    if (bound >= [3,4,6,10][level]) break
  }
  return best!
}

function network(level: number, rng:RNG) {
  const n = [3,3,4,5][level]
  const all = indices(n*n)
  // Start with a planar lattice. Removing a non-corner vertex leaves
  // a vacancy. Adjacent corners connect to an inner node across a diagonal.
  const omitted = [[1,3,8],[3,5],[2,13],[24]][level]
  const layout = all.filter(slot=>!omitted.includes(slot))
  const edges: Edge[] = []
  const link = (u:number,v:number) => {
    const a=layout.indexOf(u), b=layout.indexOf(v)
    if (a>=0 && b>=0) edges.push([a,b])
  }
  for (const slot of layout) {
    if (slot%n!==n-1) link(slot,slot+1)
    if (slot<n*(n-1)) link(slot,slot+n)
  }
  if (n===3) {
    for (const corner of [0,2,6,8]) link(corner,4)
    link(0,6)
    if (!level) link(0,2)
    else link(2,8)
  } else {
    link(0,n+1)
    link(n-1,2*n-2)
    link(n*(n-1),n*(n-2)+1)
    if (level===2) link(10,15)
    else link(n*n-1-n,n*n-2)
    if (rng()<.5) link(n+1,2*n+2)
    else link(n+2,2*n+1)
  }
  const count = [2,4,6,11][level]
  const holes = omitted.length
  let best
  let bestScore = -Infinity
  for (let attempt=0;attempt<80;attempt++) {
    const order=shuffle(all,rng)
    const board=layout.slice()
    const free=omitted.slice()
    const route:Move[]=[]
    const unused = order.filter(k=>k<board.length)
    for(let step=0;step<count;step++){
      const i=Math.floor(rng()*holes)
      // Keep most wires local on the dense 5×5 board. Consecutive
      // swaps still form a long cycle through the lone empty slot.
      const near = n===5 ? unused.findIndex(node => {
        const a=point(n,board[node]), b=point(n,free[i])
        return Math.hypot(a.x-b.x,a.y-b.y) <= 2.25
      }) : 0
      const [node]=unused.splice(Math.max(0,near),1)
      route.unshift({kind:'untangle',node,slot:board[node]})
      ;[board[node],free[i]]=[free[i],board[node]]
    }
    const grid:Network={ gameType:'untangle', n, board, initial:board, edges, steps:0 }
    const {marks,knots,minimum}=inspectNetwork(grid)
    if(!minimum)continue
    if(minimum===1 && free.some(slot => board.some((_,node) =>
      gridWon(moveGrid(grid,{kind:'untangle',node,slot})))))continue
    const score= Math.min(minimum,[1,2,3,5][level])*12 - knots.size*5 -
      Math.abs(marks.length-[3,7,10,20][level])
    if (score>bestScore){bestScore=score;best=ready(grid,route)}
    if(score===[12,24,36,60][level])break
  }
  if (best) return best
  // Known scrambles for deterministic or unusually repetitive random sources.
  const board = [
    [0,2,4,3,5,7],
    [5,1,8,4,6,0,3],
    [0,1,3,7,5,6,2,8,12,10,11,4,13,14],
    [0,1,2,3,4,5,7,8,13,9,10,6,11,24,14,15,16,12,17,19,20,21,22,18],
  ][level]
  const order = [[4,3],[2,5,6,0],[8,11,13,3,12,6],[23,18,17,12,11,6,7,8,13]][level]
  return ready<Network>({gameType:'untangle',n,board,initial:board,edges,steps:0},
    order.map(node=>({kind:'untangle',node,slot:layout[node]})))
}

// A construction route is returned for verification, never included in
// the saved session or the shared PvP seed.
export function buildGridPuzzle(id:GridGame,difficulty:string,rng:RNG=Math.random) {
  const level=['easy','medium','hard','extreme'].indexOf(difficulty.toLowerCase())
  if(level<0)throw new Error('Unknown puzzle difficulty')
  switch(id){
    case 'flip': return lights(level,rng)
    case 'fold': return paper(level,rng)
    case 'untangle': return network(level,rng)
    default: return numbered(id,level,rng)
  }
}
