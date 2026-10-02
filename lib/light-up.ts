// ── Light Up (Akari) Engine ──────────────────────────────────────────────────
//
// Rules:
//   - Grid of white cells and black walls.
//   - Place bulbs on white cells.
//   - A bulb illuminates its own cell + all cells in 4 directions until blocked.
//   - WIN: every white cell is illuminated AND no two bulbs see each other.
//   - Numbered walls: the clue digit = exactly how many bulbs are adjacent.

export type CellType = 'white' | 'black'

export interface LightUpCell {
  type: CellType
  /** Only valid when type === 'black'. -1 means no clue. */
  clue: number  // -1 (no clue) | 0 | 1 | 2 | 3 | 4
  hasBulb: boolean
  hasX?: boolean
  isIlluminated: boolean  // derived, computed from bulb positions
  isGrave?: boolean
}

export interface LightUpState {
  grid: LightUpCell[][]
  rows: number
  cols: number
  gameType: 'light-up'
}

// ── Difficulty config ────────────────────────────────────────────────────────

const DIFFICULTIES = {
  easy:    { rows: 7,  cols: 7,  wallDensity: 0.22, clueChance: 0.75 },
  medium:  { rows: 10, cols: 10, wallDensity: 0.18, clueChance: 0.55 },
  hard:    { rows: 14, cols: 14, wallDensity: 0.15, clueChance: 0.35 },
  extreme: { rows: 14, cols: 14, wallDensity: 0.12, clueChance: 0.15 },
}

// ── Helpers ──────────────────────────────────────────────────────────────────

const DIRS = [[-1, 0], [1, 0], [0, -1], [0, 1]] as const

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

function makeEmptyGrid(rows: number, cols: number): LightUpCell[][] {
  return Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => ({
      type: 'white' as CellType,
      clue: -1,
      hasBulb: false,
      hasX: false,
      isIlluminated: false,
    }))
  )
}

// ── Illumination computation ─────────────────────────────────────────────────

/**
 * Given a grid layout (walls + bulb positions), compute which cells are lit.
 * Returns a Set of "r,c" strings that are illuminated by at least one bulb.
 */
export function computeIllumination(
  grid: LightUpCell[][],
  rows: number,
  cols: number
): Set<string> {
  const lit = new Set<string>()

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (grid[r][c].hasBulb) {
        lit.add(`${r},${c}`)
        for (const [dr, dc] of DIRS) {
          let nr = r + dr
          let nc = c + dc
          while (nr >= 0 && nr < rows && nc >= 0 && nc < cols) {
            if (grid[nr][nc].type === 'black') break
            lit.add(`${nr},${nc}`)
            nr += dr
            nc += dc
          }
        }
      }
    }
  }
  return lit
}

/**
 * Count how many adjacent (N/S/E/W) cells to (r,c) contain a bulb.
 */
function countAdjacentBulbs(
  grid: LightUpCell[][],
  rows: number,
  cols: number,
  r: number,
  c: number
): number {
  let count = 0
  for (const [dr, dc] of DIRS) {
    const nr = r + dr
    const nc = c + dc
    if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && grid[nr][nc].hasBulb) {
      count++
    }
  }
  return count
}

// ── Conflict detection ───────────────────────────────────────────────────────

/**
 * Returns a set of "r,c" keys that are in conflict:
 *  - Bulb cells that are illuminated by another bulb (line-of-sight conflict)
 *  - Black wall cells whose adjacent bulb count violates the clue
 */
export function getLightUpConflicts(state: LightUpState): Set<string> {
  const { grid, rows, cols } = state
  const conflicts = new Set<string>()

  // Check line-of-sight between bulbs
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (!grid[r][c].hasBulb) continue
      for (const [dr, dc] of DIRS) {
        let nr = r + dr
        let nc = c + dc
        while (nr >= 0 && nr < rows && nc >= 0 && nc < cols) {
          if (grid[nr][nc].type === 'black') break
          if (grid[nr][nc].isGrave) {
            conflicts.add(`${r},${c}`)
            conflicts.add(`${nr},${nc}`)
          }
          if (grid[nr][nc].hasBulb) {
            conflicts.add(`${r},${c}`)
            conflicts.add(`${nr},${nc}`)
          }
          nr += dr
          nc += dc
        }
      }
    }
  }

  // Check numbered walls
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const cell = grid[r][c]
      if (cell.type === 'black' && cell.clue >= 0) {
        const actual = countAdjacentBulbs(grid, rows, cols, r, c)
        if (actual !== cell.clue) {
          conflicts.add(`${r},${c}`)
        }
      }
    }
  }

  return conflicts
}

// ── Win condition ────────────────────────────────────────────────────────────

/**
 * Returns true when:
 *  1. Every white cell is illuminated.
 *  2. No two bulbs can see each other.
 *  3. Every numbered wall has exactly the correct adjacent bulb count.
 */
export function checkLightUpWin(state: LightUpState): boolean {
  const { grid, rows, cols } = state

  const lit = computeIllumination(grid, rows, cols)
  const conflicts = getLightUpConflicts(state)

  if (conflicts.size > 0) return false

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (grid[r][c].type === 'white' && !grid[r][c].isGrave && !lit.has(`${r},${c}`)) return false
    }
  }

  return true
}

// ── Puzzle Generation ────────────────────────────────────────────────────────
//
// Strategy (deterministic, no browser-freeze backtracking):
//   1. Place walls randomly using density config.
//   2. Find a valid bulb placement by greedily covering unlit white cells.
//   3. Compute clues for walls that have 1-4 adjacent bulbs (filtered by clueChance).
//   4. Strip bulbs from the grid (player starts with empty board).

/**
 * Greedy solver: given a wall layout, find a valid bulb placement.
 * Returns a set of "r,c" bulb positions, or null if impossible.
 */
function solveBulbs(
  wallGrid: boolean[][],
  graveGrid: boolean[][],
  rows: number,
  cols: number,
  maxAttempts = 30
): Set<string> | null {
  const isWall = (r: number, c: number) =>
    r < 0 || r >= rows || c < 0 || c >= cols || wallGrid[r][c]

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const bulbs = new Set<string>()
    const litCells = new Set<string>()

    // Get all white cells, shuffled each attempt
    const whiteCells: [number, number][] = []
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (!wallGrid[r][c] && !graveGrid[r][c]) whiteCells.push([r, c])
      }
    }
    const order = shuffle(whiteCells)

    for (const [r, c] of order) {
      if (litCells.has(`${r},${c}`)) continue  // already lit, skip

      // Check if any existing bulb sees this cell (would conflict)
      let conflict = false
      for (const [dr, dc] of DIRS) {
        let nr = r + dr
        let nc = c + dc
        while (!isWall(nr, nc)) {
          if (graveGrid[nr][nc]) {
            conflict = true
            break
          }
          if (bulbs.has(`${nr},${nc}`)) {
            conflict = true
            break
          }
          nr += dr
          nc += dc
        }
        if (conflict) break
      }

      if (!conflict) {
        bulbs.add(`${r},${c}`)
        litCells.add(`${r},${c}`)
        for (const [dr, dc] of DIRS) {
          let nr = r + dr
          let nc = c + dc
          while (!isWall(nr, nc)) {
            litCells.add(`${nr},${nc}`)
            nr += dr
            nc += dc
          }
        }
      }
    }

    // Verify all white cells are lit
    let allLit = true
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (!wallGrid[r][c] && !graveGrid[r][c] && !litCells.has(`${r},${c}`)) {
          allLit = false
          break
        }
      }
      if (!allLit) break
    }

    if (allLit) return bulbs
  }

  return null
}

// ── Public generation function ───────────────────────────────────────────────

export function generateLightUp(difficulty: string, isSpooky?: boolean): LightUpState {
  const diffKey = difficulty.toLowerCase() as keyof typeof DIFFICULTIES
  const config = DIFFICULTIES[diffKey] ?? DIFFICULTIES.medium
  const { rows, cols, wallDensity, clueChance } = config

  const MAX_GEN_ATTEMPTS = 15

  for (let genAttempt = 0; genAttempt < MAX_GEN_ATTEMPTS; genAttempt++) {
    // ── Step 1: Place walls ──────────────────────────────────────────────────
    const wallGrid: boolean[][] = Array.from({ length: rows }, () =>
      Array(cols).fill(false)
    )
    const graveGrid: boolean[][] = Array.from({ length: rows }, () =>
      Array(cols).fill(false)
    )

    const totalCells = rows * cols
    const targetWalls = Math.floor(totalCells * wallDensity)

    const allPositions = shuffle(
      Array.from({ length: totalCells }, (_, i) => [Math.floor(i / cols), i % cols] as [number, number])
    )

    let wallsPlaced = 0
    for (const [r, c] of allPositions) {
      if (wallsPlaced >= targetWalls) break
      wallGrid[r][c] = true
      wallsPlaced++
    }



    // ── Step 2: Find bulb solution ───────────────────────────────────────────
    const bulbs = solveBulbs(wallGrid, graveGrid, rows, cols)
    if (!bulbs) continue

    // ── Step 2.5: Spooky Graves placement ───────────────────────────────────
    if (isSpooky) {
      const safeWalls: [number, number][] = []
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          if (wallGrid[r][c]) {
            let isHit = false
            for (const [dr, dc] of DIRS) {
              let nr = r + dr
              let nc = c + dc
              while (nr >= 0 && nr < rows && nc >= 0 && nc < cols) {
                if (wallGrid[nr][nc]) break
                if (bulbs.has(`${nr},${nc}`)) {
                  isHit = true
                  break
                }
                nr += dr
                nc += dc
              }
              if (isHit) break
            }
            if (!isHit) safeWalls.push([r, c])
          }
        }
      }

      if (safeWalls.length === 0) continue // Retry if no safe walls exist

      shuffle(safeWalls)
      const numGraves = Math.min(safeWalls.length, Math.max(1, Math.floor(targetWalls * 0.15)))
      for (let i = 0; i < numGraves; i++) {
        const [gr, gc] = safeWalls[i]
        wallGrid[gr][gc] = false
        graveGrid[gr][gc] = true
      }
    }

    // ── Step 3: Build full grid with solution ────────────────────────────────
    const solutionGrid = makeEmptyGrid(rows, cols)
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (wallGrid[r][c]) {
          solutionGrid[r][c].type = 'black'
        } else if (graveGrid[r][c]) {
          solutionGrid[r][c].type = 'white'
          solutionGrid[r][c].isGrave = true
        } else if (bulbs.has(`${r},${c}`)) {
          solutionGrid[r][c].hasBulb = true
        }
      }
    }

    // ── Step 4: Assign clues to walls ────────────────────────────────────────
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (solutionGrid[r][c].type === 'black') {
          const adj = countAdjacentBulbs(solutionGrid, rows, cols, r, c)
          if (Math.random() < clueChance) {
            solutionGrid[r][c].clue = adj
          }
        }
      }
    }

    // ── Step 5: Strip bulbs — player starts blank ────────────────────────────
    const playerGrid = makeEmptyGrid(rows, cols)
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        playerGrid[r][c].type = solutionGrid[r][c].type
        playerGrid[r][c].clue = solutionGrid[r][c].clue
        playerGrid[r][c].isGrave = solutionGrid[r][c].isGrave
        // hasBulb starts false
      }
    }

    return {
      grid: playerGrid,
      rows,
      cols,
      gameType: 'light-up',
    }
  }

  // ── Fallback: guaranteed simple puzzle ──────────────────────────────────
  return generateFallback(isSpooky)
}

function generateFallback(isSpooky?: boolean): LightUpState {
  const rows = 7
  const cols = 7
  const grid = makeEmptyGrid(rows, cols)

  const wallPositions: [number, number][] = [
    [0, 2], [0, 5], [2, 0], [2, 4], [3, 3], [4, 2], [4, 6], [6, 1], [6, 4]
  ]
  for (const [r, c] of wallPositions) {
    grid[r][c].type = 'black'
    grid[r][c].clue = -1
  }

  if (isSpooky) {
    grid[0][2].type = 'white'
    grid[0][2].isGrave = true
    grid[0][2].clue = -1
  }

  return { grid, rows, cols, gameType: 'light-up' }
}

// ── Derived state helper ─────────────────────────────────────────────────────

/**
 * Returns a new grid with isIlluminated flags recomputed from current bulb positions.
 */
export function applyIllumination(state: LightUpState): LightUpState {
  const { grid, rows, cols } = state
  const lit = computeIllumination(grid, rows, cols)

  const newGrid = grid.map((row, r) =>
    row.map((cell, c) => ({
      ...cell,
      isIlluminated: cell.type === 'white' && lit.has(`${r},${c}`),
    }))
  )

  return { ...state, grid: newGrid }
}
