// ── Futoshiki Engine ────────────────────────────────────────────────────────

export interface FutoshikiCell {
  value: number | null
  isGiven: boolean
}

export interface Inequality {
  r1: number
  c1: number
  r2: number
  c2: number
  type: '<' | '>' // r1,c1 is [type] r2,c2
}

export interface FutoshikiState {
  grid: FutoshikiCell[][]
  inequalities: Inequality[]
  size: number
  gameType: 'futoshiki'
}

export const DIFFICULTIES = {
  easy:    { size: 4, givenRatio: 0.40, inequalityRatio: 0.30 },
  medium:  { size: 5, givenRatio: 0.30, inequalityRatio: 0.25 },
  hard:    { size: 6, givenRatio: 0.25, inequalityRatio: 0.25 },
  extreme: { size: 8, givenRatio: 0.15, inequalityRatio: 0.25 },
}

// ── Helpers ─────────────────────────────────────────────────────────────────

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
      ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

// ── Latin Square Generation ─────────────────────────────────────────────────

function generateLatinSquare(n: number): number[][] {
  const grid: number[][] = Array.from({ length: n }, () => Array(n).fill(0))

  const solve = (pos: number): boolean => {
    if (pos === n * n) return true
    const r = Math.floor(pos / n)
    const c = pos % n

    const nums = shuffle(Array.from({ length: n }, (_, i) => i + 1))

    for (const num of nums) {
      // Check row
      let valid = true
      for (let cc = 0; cc < c; cc++) {
        if (grid[r][cc] === num) { valid = false; break }
      }
      if (!valid) continue

      // Check column
      for (let rr = 0; rr < r; rr++) {
        if (grid[rr][c] === num) { valid = false; break }
      }
      if (!valid) continue

      grid[r][c] = num
      if (solve(pos + 1)) return true
      grid[r][c] = 0
    }

    return false
  }

  solve(0)
  return grid
}

// ── Solver (for uniqueness validation) ──────────────────────────────────────

function countSolutions(
  grid: (number | null)[][],
  inequalities: Inequality[],
  n: number,
  maxCount: number,
): number {
  let count = 0

  const isValid = (r: number, c: number, val: number): boolean => {
    // Row uniqueness
    for (let cc = 0; cc < n; cc++) {
      if (cc !== c && grid[r][cc] === val) return false
    }
    // Column uniqueness
    for (let rr = 0; rr < n; rr++) {
      if (rr !== r && grid[rr][c] === val) return false
    }
    // Check inequalities involving this cell
    for (const ineq of inequalities) {
      if (ineq.r1 === r && ineq.c1 === c) {
        const other = grid[ineq.r2][ineq.c2]
        if (other !== null) {
          if (ineq.type === '<' && !(val < other)) return false
          if (ineq.type === '>' && !(val > other)) return false
        }
      }
      if (ineq.r2 === r && ineq.c2 === c) {
        const other = grid[ineq.r1][ineq.c1]
        if (other !== null) {
          if (ineq.type === '<' && !(other < val)) return false
          if (ineq.type === '>' && !(other > val)) return false
        }
      }
    }
    return true
  }

  // Branch on the smallest remaining domain. Row-major guesses can take
  // minutes on sparse 8x8 grids, especially while checking uniqueness.
  let remaining = 30000
  const solve = (): void => {
    if (--remaining < 0) {
      count = maxCount // Inconclusive. Ask the generator for another clue.
      return
    }
    let row = -1, col = -1
    let best: number[] = []
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        if (grid[r][c] !== null) continue
        const candidates: number[] = []
        for (let v = 1; v <= n; v++) {
          if (isValid(r, c, v)) candidates.push(v)
        }
        if (!candidates.length) return
        if (row < 0 || candidates.length < best.length) {
          row = r
          col = c
          best = candidates
        }
      }
    }
    if (row < 0) {
      count++
      return
    }
    for (const v of best) {
      grid[row][col] = v
      solve()
      grid[row][col] = null
      if (count >= maxCount) return
    }
  }

  solve()
  return count
}

// ── Generation ──────────────────────────────────────────────────────────────

export function generateFutoshiki(difficulty: string): FutoshikiState {
  const diffLower = difficulty.toLowerCase() as keyof typeof DIFFICULTIES
  const config = DIFFICULTIES[diffLower] || DIFFICULTIES.medium
  const { size, givenRatio, inequalityRatio } = config

  // 1. Generate completed Latin square
  const solution = generateLatinSquare(size)

  // 2. Derive all possible inequalities from adjacent pairs
  const allInequalities: Inequality[] = []

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      // Right neighbor
      if (c + 1 < size) {
        allInequalities.push({
          r1: r, c1: c, r2: r, c2: c + 1,
          type: solution[r][c] < solution[r][c + 1] ? '<' : '>',
        })
      }
      // Bottom neighbor
      if (r + 1 < size) {
        allInequalities.push({
          r1: r, c1: c, r2: r + 1, c2: c,
          type: solution[r][c] < solution[r + 1][c] ? '<' : '>',
        })
      }
    }
  }

  // 3. Select a subset of inequalities
  const targetIneq = Math.max(3, Math.floor(allInequalities.length * inequalityRatio))
  const shuffledIneq = shuffle(allInequalities)
  const selectedIneq = shuffledIneq.slice(0, targetIneq)

  // 4. Determine givens
  const totalCells = size * size
  const targetGivens = Math.max(1, Math.floor(totalCells * givenRatio))

  const allPositions = shuffle(
    Array.from({ length: totalCells }, (_, i) => ({
      r: Math.floor(i / size),
      c: i % size,
    })),
  )

  const givenSet = new Set<string>()
  for (let i = 0; i < targetGivens && i < allPositions.length; i++) {
    givenSet.add(`${allPositions[i].r},${allPositions[i].c}`)
  }

  // 5. Check uniqueness — if not unique, add more givens
  const buildPuzzleGrid = (): (number | null)[][] => {
    return Array.from({ length: size }, (_, r) =>
      Array.from({ length: size }, (_, c) =>
        givenSet.has(`${r},${c}`) ? solution[r][c] : null,
      ),
    )
  }

  let puzzleGrid = buildPuzzleGrid()
  let solutions = countSolutions(puzzleGrid, selectedIneq, size, 2)

  // Add more givens until unique (but limit attempts)
  let extraIdx = targetGivens
  let safetyCounter = 0
  while (solutions !== 1 && extraIdx < allPositions.length && safetyCounter < 50) {
    givenSet.add(`${allPositions[extraIdx].r},${allPositions[extraIdx].c}`)
    extraIdx++
    puzzleGrid = buildPuzzleGrid()
    solutions = countSolutions(puzzleGrid, selectedIneq, size, 2)
    safetyCounter++
  }

  // 6. Build the game state
  const grid: FutoshikiCell[][] = Array.from({ length: size }, (_, r) =>
    Array.from({ length: size }, (_, c) => {
      const isGiven = givenSet.has(`${r},${c}`)
      return {
        value: isGiven ? solution[r][c] : null,
        isGiven,
      }
    }),
  )

  return {
    grid,
    inequalities: selectedIneq,
    size,
    gameType: 'futoshiki',
  }
}

// ── Validation ──────────────────────────────────────────────────────────────

export function checkFutoshikiWin(state: FutoshikiState): boolean {
  const { grid, inequalities, size } = state

  // 1. All cells must be filled
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (grid[r][c].value === null) return false
    }
  }

  // 2. Row uniqueness
  for (let r = 0; r < size; r++) {
    const seen = new Set<number>()
    for (let c = 0; c < size; c++) {
      const v = grid[r][c].value!
      if (seen.has(v)) return false
      seen.add(v)
    }
  }

  // 3. Column uniqueness
  for (let c = 0; c < size; c++) {
    const seen = new Set<number>()
    for (let r = 0; r < size; r++) {
      const v = grid[r][c].value!
      if (seen.has(v)) return false
      seen.add(v)
    }
  }

  // 4. Inequality constraints
  for (const ineq of inequalities) {
    const a = grid[ineq.r1][ineq.c1].value!
    const b = grid[ineq.r2][ineq.c2].value!
    if (ineq.type === '<' && !(a < b)) return false
    if (ineq.type === '>' && !(a > b)) return false
  }

  return true
}

export function getFutoshikiConflicts(state: FutoshikiState): Set<string> {
  const conflicts = new Set<string>()
  const { grid, inequalities, size } = state

  // Row duplicates
  for (let r = 0; r < size; r++) {
    const valMap = new Map<number, number[]>()
    for (let c = 0; c < size; c++) {
      const v = grid[r][c].value
      if (v) {
        if (!valMap.has(v)) valMap.set(v, [])
        valMap.get(v)!.push(c)
      }
    }
    for (const [, cols] of valMap) {
      if (cols.length > 1) {
        for (const c of cols) conflicts.add(`${r},${c}`)
      }
    }
  }

  // Column duplicates
  for (let c = 0; c < size; c++) {
    const valMap = new Map<number, number[]>()
    for (let r = 0; r < size; r++) {
      const v = grid[r][c].value
      if (v) {
        if (!valMap.has(v)) valMap.set(v, [])
        valMap.get(v)!.push(r)
      }
    }
    for (const [, rows] of valMap) {
      if (rows.length > 1) {
        for (const r of rows) conflicts.add(`${r},${c}`)
      }
    }
  }

  // Inequality violations
  for (const ineq of inequalities) {
    const a = grid[ineq.r1][ineq.c1].value
    const b = grid[ineq.r2][ineq.c2].value
    if (a && b) {
      const numA = Number(a)
      const numB = Number(b)
      if (ineq.type === '<' && !(numA < numB)) {
        conflicts.add(`${ineq.r1},${ineq.c1}`)
        conflicts.add(`${ineq.r2},${ineq.c2}`)
      }
      if (ineq.type === '>' && !(numA > numB)) {
        conflicts.add(`${ineq.r1},${ineq.c1}`)
        conflicts.add(`${ineq.r2},${ineq.c2}`)
      }
    }
  }

  return conflicts
}
