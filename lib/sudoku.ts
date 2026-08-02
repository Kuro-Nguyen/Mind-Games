/**
 * lib/sudoku.ts
 * ─────────────────────────────────────────────────────────
 * Robust 9×9 Classic Sudoku engine.
 *
 * Public API
 * ──────────
 *   generatePuzzle(difficulty?)  → { puzzle, solution }
 *   isValidMove(board, row, col, value) → boolean
 *   isBoardComplete(board)       → boolean
 *   getConflicts(board)          → Set<string>   ("row-col" keys)
 */

export type SudokuGrid = number[][] // 0 = empty, 1-9 = filled

export type Difficulty = 'easy' | 'medium' | 'hard' | 'extreme'

/** Cells removed per difficulty */
const CELLS_TO_REMOVE: Record<Difficulty, number> = {
  easy: 36,     // 45 clues remaining (>30)
  medium: 56,   // 25 clues remaining (20-30)
  hard: 64,     // 17 clues remaining (15-20)
  extreme: 64,  // 17 clues remaining (fallback to mathematical minimum for unique solution)
}

// ─────────────────────────────────────────────────────────
// Internal helpers
// ─────────────────────────────────────────────────────────

function cloneGrid(grid: SudokuGrid): SudokuGrid {
  return grid.map((row) => [...row])
}

/** Seeded shuffle using Fisher-Yates (uses Math.random – good enough for games). */
function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/** Returns true if placing `num` at (row, col) in `grid` breaks no Sudoku rules. */
function isPlacementSafe(grid: SudokuGrid, row: number, col: number, num: number): boolean {
  // Row
  if (grid[row].includes(num)) return false
  // Column
  for (let r = 0; r < 9; r++) {
    if (grid[r][col] === num) return false
  }
  // 3×3 box
  const br = Math.floor(row / 3) * 3
  const bc = Math.floor(col / 3) * 3
  for (let r = br; r < br + 3; r++) {
    for (let c = bc; c < bc + 3; c++) {
      if (grid[r][c] === num) return false
    }
  }
  return true
}

/**
 * Backtracking solver.
 * @param grid  Mutated in-place.
 * @param randomise  Shuffle candidate digits so each call produces a different solution.
 * @param limit      Stop after finding this many solutions (use 2 to check uniqueness).
 * @returns number of solutions found (up to `limit`).
 */
function solve(grid: SudokuGrid, randomise = false, limit = 1): number {
  for (let row = 0; row < 9; row++) {
    for (let col = 0; col < 9; col++) {
      if (grid[row][col] !== 0) continue

      const candidates = randomise
        ? shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9])
        : [1, 2, 3, 4, 5, 6, 7, 8, 9]

      let count = 0
      for (const num of candidates) {
        if (isPlacementSafe(grid, row, col, num)) {
          grid[row][col] = num
          count += solve(grid, randomise, limit - count)
          if (count >= limit) return count
          grid[row][col] = 0
        }
      }
      return count // dead-end, backtrack
    }
  }
  return 1 // all cells filled → valid solution
}

/** Checks if the puzzle has exactly one solution. */
function hasUniqueSolution(puzzle: SudokuGrid): boolean {
  const copy = cloneGrid(puzzle)
  return solve(copy, false, 2) === 1
}

// ─────────────────────────────────────────────────────────
// Public: generatePuzzle
// ─────────────────────────────────────────────────────────

export interface PuzzleResult {
  /** Puzzle with 0s for empty cells (givens + blanks). */
  puzzle: SudokuGrid
  /** The complete, unique solution. */
  solution: SudokuGrid
}

/**
 * Generates a valid, uniquely-solvable Sudoku puzzle.
 *
 * Algorithm:
 *   1. Build a fully filled grid via randomised backtracking.
 *   2. Copy to create the solution.
 *   3. Remove cells one-by-one (random order), checking uniqueness after each removal.
 *      If uniqueness is lost, keep the cell.  Repeat until target clues are removed.
 */
export function generatePuzzle(difficulty: Difficulty = 'medium'): PuzzleResult {
  // Step 1 – build full solution
  const solution: SudokuGrid = Array.from({ length: 9 }, () => Array(9).fill(0))
  solve(solution, true) // randomised → different puzzle each call

  // Step 2 – start with the full grid and remove cells
  const puzzle = cloneGrid(solution)
  const cellOrder = shuffle(
    Array.from({ length: 81 }, (_, i) => ({ row: Math.floor(i / 9), col: i % 9 })),
  )

  const target = CELLS_TO_REMOVE[difficulty]
  let removed = 0

  for (const { row, col } of cellOrder) {
    if (removed >= target) break
    const backup = puzzle[row][col]
    puzzle[row][col] = 0

    if (hasUniqueSolution(puzzle)) {
      removed++
    } else {
      puzzle[row][col] = backup // restore – uniqueness violated
    }
  }

  return { puzzle, solution }
}

// ─────────────────────────────────────────────────────────
// Public: validation helpers
// ─────────────────────────────────────────────────────────

/**
 * Returns true if placing `value` at (row, col) is a valid Sudoku move,
 * ignoring the current occupant of that cell.
 */
export function isValidMove(
  board: SudokuGrid,
  row: number,
  col: number,
  value: number,
): boolean {
  // Temporarily blank the cell so the cell doesn't conflict with itself
  const temp = cloneGrid(board)
  temp[row][col] = 0
  return isPlacementSafe(temp, row, col, value)
}

/**
 * Returns a Set of "row-col" strings for every cell that conflicts with
 * at least one peer (row / column / box).  Empty cells (0) are never flagged.
 */
export function getConflicts(board: SudokuGrid): Set<string> {
  const conflicts = new Set<string>()

  for (let row = 0; row < 9; row++) {
    for (let col = 0; col < 9; col++) {
      const val = board[row][col]
      if (val === 0) continue

      // Check row
      for (let c2 = 0; c2 < 9; c2++) {
        if (c2 !== col && board[row][c2] === val) {
          conflicts.add(`${row}-${col}`)
          conflicts.add(`${row}-${c2}`)
        }
      }
      // Check column
      for (let r2 = 0; r2 < 9; r2++) {
        if (r2 !== row && board[r2][col] === val) {
          conflicts.add(`${row}-${col}`)
          conflicts.add(`${r2}-${col}`)
        }
      }
      // Check box
      const br = Math.floor(row / 3) * 3
      const bc = Math.floor(col / 3) * 3
      for (let r2 = br; r2 < br + 3; r2++) {
        for (let c2 = bc; c2 < bc + 3; c2++) {
          if ((r2 !== row || c2 !== col) && board[r2][c2] === val) {
            conflicts.add(`${row}-${col}`)
            conflicts.add(`${r2}-${c2}`)
          }
        }
      }
    }
  }
  return conflicts
}

/**
 * Returns true when every cell is filled and there are no conflicts.
 */
export function isBoardComplete(board: SudokuGrid): boolean {
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      if (board[r][c] === 0) return false
    }
  }
  return getConflicts(board).size === 0
}
