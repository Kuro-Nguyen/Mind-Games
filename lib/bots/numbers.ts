import { isBoardComplete, type SudokuGrid } from '../sudoku'
import { checkFutoshikiWin, type FutoshikiState } from '../futoshiki'
import { checkKakuroWin, type KakuroState } from '../kakuro'
import { checkBinairoWin, type BinairoState } from '../binairo'
import { Constraints, range } from './constraints'
import { type Move, play } from './moves'

function digits(s: Constraints, n: number, given = 0) {
  const vars = range(n).map(() => s.variable())
  s.count(vars)
  if (given) s.count([vars[given - 1]])
  return vars
}

function fill(s: Constraints, grid: number[][][], enter: (r: number, c: number, digit: number) => boolean, check: () => boolean) {
  const steps = new Map<number, Move>()
  grid.forEach((row, r) => row.forEach((vars, c) => {
    vars.forEach((id, i) => steps.set(id, play(r * grid.length + c, i + 1)))
  }))
  const moves: Move[] = []
  const solved = s.solve(chosen => {
    for (const id of chosen) {
      const step = steps.get(id)
      if (!step) continue
      const row = Math.floor(step.target / grid.length)
      if (enter(row, step.target % grid.length, step.value!)) moves.push(step)
    }
    return check()
  })
  return solved ? moves : []
}

function latinSquare(s: Constraints, grid: number[][][]) {
  for (const i of range(grid.length)) {
    for (const d of range(grid.length)) {
      s.count(grid[i].map(cell => cell[d]))
      s.count(grid.map(row => row[i][d]))
    }
  }
}

export function solveSudoku(grid: SudokuGrid) {
  const s = new Constraints()
  const vars = grid.map(row => row.map(value => digits(s, 9, value)))
  latinSquare(s, vars)
  for (const box of range(9)) {
    for (const d of range(9)) {
      s.count(range(9).map(i => vars[3 * Math.floor(box / 3) + Math.floor(i / 3)][3 * (box % 3) + i % 3][d]))
    }
  }
  return fill(s, vars, (r, c, d) => {
    if (grid[r][c]) return false
    grid[r][c] = d
    return true
  }, () => isBoardComplete(grid))
}

export function solveFutoshiki(state: FutoshikiState) {
  const s = new Constraints()
  const vars = state.grid.map(row => row.map(cell => digits(s, state.size, cell.value ?? 0)))
  latinSquare(s, vars)
  for (const { r1, c1, r2, c2, type } of state.inequalities) {
    const a = vars[r1][c1], b = vars[r2][c2]
    const [small, big] = type === '<' ? [a, b] : [b, a]
    for (const i of range(state.size)) {
      // If one endpoint takes this value, the other must have support.
      s.count([-small[i], ...big.slice(i + 1)], 1, state.size)
      s.count([-big[i], ...small.slice(0, i)], 1, state.size)
    }
  }
  return fill(s, vars, (r, c, value) => {
    const cell = state.grid[r][c]
    if (cell.isGiven) return false
    cell.value = value
    return true
  }, () => checkFutoshikiWin(state))
}

export function solveKakuro(state: KakuroState) {
  const s = new Constraints()
  const vars = state.grid.map(row => row.map(cell => cell.type === 'white' ? digits(s, 9) : []))
  function run(r: number, c: number, dr: number, dc: number, sum: number) {
    const cells = []
    while (vars[r]?.[c]?.length) {
      cells.push(vars[r][c])
      r += dr
      c += dc
    }
    // A run selects one subset of 1..9, each digit used exactly once.
    const options: { id: number, mask: number }[] = []
    for (let mask = 1; mask < 512; mask++) {
      let total = 0, length = 0
      for (let d = 0; d < 9; d++) {
        if (mask & (1 << d)) { length++; total += d + 1 }
      }
      if (length === cells.length && total === sum) options.push({ id: s.variable(), mask })
    }
    s.count(options.map(o => o.id))
    for (const d of range(9)) {
      const excludes = options.filter(o => !(o.mask & (1 << d))).map(o => o.id)
      s.count([...excludes, ...cells.map(cell => cell[d])])
    }
  }
  state.grid.forEach((row, r) => row.forEach((cell, c) => {
    if (cell.type !== 'black') return
    if (cell.down) run(r + 1, c, 1, 0, cell.down)
    if (cell.right) run(r, c + 1, 0, 1, cell.right)
  }))
  return fill(s, vars, (r, c, value) => {
    const cell = state.grid[r][c]
    if (cell.type === 'white') cell.value = value
    return true
  }, () => checkKakuroWin(state.grid))
}

export function solveBinairo(state: BinairoState) {
  const s = new Constraints()
  const vars = state.grid.map(row => row.map(cell => {
    const id = s.variable()
    if (cell.value !== null) s.count([id], cell.value)
    return id
  }))
  function line(ids: number[], clues: ('diff' | 'same' | null)[]) {
    s.count(ids, ids.length / 2)
    ids.forEach((id, i) => {
      if (i > 1) s.count(ids.slice(i - 2, i + 1), 1, 2)
      if (clues[i]) s.count([id, clues[i] === 'diff' ? ids[i + 1] : -ids[i + 1]])
    })
  }
  vars.forEach((row, i) => {
    line(row, state.hClues[i])
    line(vars.map(row => row[i]), state.vClues.map(row => row[i]))
  })
  const moves: Move[] = []
  const solved = s.solve(chosen => {
    vars.forEach((row, r) => row.forEach((id, c) => {
      if (state.grid[r][c].isInitial) return
      const value = chosen.has(id) ? 1 : 0
      state.grid[r][c].value = value
      moves.push(play(r * state.width + c, value))
    }))
    return checkBinairoWin(state)
  })
  return solved ? moves : []
}
