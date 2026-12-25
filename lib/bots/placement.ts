import { type ShikakuGrid, type Rectangle, validateRectangles } from '../shikaku'
import { type QueensState, checkQueensWin } from '../queens'
import { type LightUpState, checkLightUpWin, applyIllumination } from '../light-up'
import { type TentsState, checkTentsWin } from '../tents-and-trees'
import { Constraints, range } from './constraints'
import { type Move, play } from './moves'

const directions = [[1,0],[0,1],[-1,0],[0,-1]]
const neighbors = (vars: number[][], r: number, c: number) =>
  directions.map(([dr, dc]) => vars[r + dr]?.[c + dc]).filter(Boolean)

function noTouch(s: Constraints, vars: number[][]) {
  vars.forEach((row, r) => row.forEach((id, c) => {
    if (!id) return
    for (const other of [row[c + 1], vars[r + 1]?.[c], vars[r + 1]?.[c - 1], vars[r + 1]?.[c + 1]]) {
      if (other) s.count([id, other], 0, 1)
    }
  }))
}

function placements(s: Constraints, vars: number[][], verify: (has: (r: number, c: number) => boolean) => boolean) {
  let moves: Move[] = []
  s.solve(chosen => {
    if (!verify((r, c) => chosen.has(vars[r][c]))) return false
    const indices = new Map(vars.flat().map((id, index) => [id, index]))
    moves = Array.from(chosen, id => play(indices.get(id)!))
    return true
  })
  return moves
}

export function solveQueens(state: QueensState) {
  const s = new Constraints()
  const vars = state.grid.map(row => row.map(() => s.variable()))
  const regions = range(state.width).map(() => [] as number[])
  vars.forEach((row, i) => {
    s.count(row)
    s.count(vars.map(row => row[i]))
    row.forEach((id, c) => regions[state.grid[i][c].regionId].push(id))
  })
  regions.forEach(ids => s.count(ids))
  noTouch(s, vars)
  return placements(s, vars, has => {
    state.grid.forEach((row, r) => row.forEach((cell, c) => { cell.hasQueen = has(r, c) }))
    return checkQueensWin(state)
  })
}

export function solveTents(state: TentsState) {
  const s = new Constraints()
  const vars = state.grid.map(row => row.map(cell => cell === 'tree' ? 0 : s.variable()))
  vars.forEach((row, r) => {
    s.count(row.filter(Boolean), state.rowClues[r])
    row.forEach((id, c) => {
      if (!id) s.count(neighbors(vars, r, c), 1, 4)
      else if (!directions.some(([dr, dc]) => state.grid[r + dr]?.[c + dc] === 'tree')) s.count([id], 0)
    })
  })
  state.colClues.forEach((n, c) => s.count(vars.map(row => row[c]).filter(Boolean), n))
  noTouch(s, vars)
  return placements(s, vars, has => {
    vars.forEach((row, r) => row.forEach((id, c) => {
      if (id) state.grid[r][c] = has(r, c) ? 'tent' : 'empty'
    }))
    return checkTentsWin(state)
  })
}

export function solveLights(state: LightUpState) {
  const s = new Constraints()
  const vars = state.grid.map(row => row.map(cell => cell.type === 'white' ? s.variable() : 0))
  vars.forEach((row, r) => row.forEach((id, c) => {
    if (!id) {
      const clue = state.grid[r][c].clue
      if (clue >= 0) s.count(neighbors(vars, r, c), clue)
      return
    }
    const visible = [id]
    for (const [dr, dc] of directions) {
      const ray = [id]
      let y = r + dr, x = c + dc
      while (vars[y]?.[x]) {
        ray.push(vars[y][x])
        visible.push(vars[y][x])
        y += dr
        x += dc
      }
      if (!vars[r - dr]?.[c - dc] && ray.length > 1) s.count(ray, 0, 1)
    }
    s.count(visible, 1, visible.length)
  }))
  return placements(s, vars, has => {
    state.grid.forEach((row, r) => row.forEach((cell, c) => { cell.hasBulb = has(r, c) }))
    return checkLightUpWin(applyIllumination(state))
  })
}

export function solveShikaku(grid: ShikakuGrid) {
  const s = new Constraints()
  const n = grid.length
  const options = new Map<number, Rectangle>()
  const covering = range(n * n).map(() => [] as number[])
  grid.forEach((row, r) => row.forEach((area, c) => {
    if (!area) return
    for (let h = 1; h <= n; h++) {
      const w = area / h
      if (!Number.isInteger(w) || w > n) continue
      for (let y = Math.max(0, r - h + 1); y <= Math.min(r, n - h); y++) {
        for (let x = Math.max(0, c - w + 1); x <= Math.min(c, n - w); x++) {
          const cells = range(area).map(i => (y + Math.floor(i / w)) * n + x + i % w)
          if (cells.some(i => i !== r * n + c && grid[Math.floor(i / n)][i % n])) continue
          const id = s.variable()
          cells.forEach(i => covering[i].push(id))
          options.set(id, { id: String(id), area, clueRow: r, clueCol: c,
            startRow: y, startCol: x, endRow: y + h - 1, endCol: x + w - 1 })
        }
      }
    }
  }))
  covering.forEach(ids => s.count(ids))
  const rectangles: Rectangle[] = []
  s.solve(chosen => {
    const picked = Array.from(chosen, id => options.get(id)!)
    if (!validateRectangles(grid, picked)) return false
    rectangles.push(...picked)
    return true
  })
  return rectangles.map(rect => play(rect.startRow * n + rect.startCol, rect.endRow * n + rect.endCol))
}
