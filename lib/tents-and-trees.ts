// ── Tents and Trees Engine ───────────────────────────────────────────────────
//
// Rules:
//   - Grid with predefined Trees.
//   - Place Tents such that:
//     1. Each Tree is paired with exactly 1 adjacent Tent (horizontally/vertically).
//     2. No two Tents touch each other (not even diagonally).
//     3. The number of Tents in each row/col matches the clues outside the grid.
//
// ─────────────────────────────────────────────────────────────────────────────

export type TentsCell = 'tree' | 'tent' | 'grass' | 'empty' | 'wolf'

export interface TentsState {
  grid: TentsCell[][]
  rows: number
  cols: number
  rowClues: number[]
  colClues: number[]
  rowWolves?: number[]
  colWolves?: number[]
  gameType: 'tents-and-trees'
}

export interface TentsConflicts {
  overRows: number[]
  overCols: number[]
  touchingTents: { r: number; c: number }[]
  invalidWolves?: { r: number; c: number }[]
  overWolfRows?: number[]
  overWolfCols?: number[]
}

const DIFFICULTIES = {
  easy: { size: 6, targetRatio: 0.18 },
  medium: { size: 8, targetRatio: 0.18 },
  hard: { size: 10, targetRatio: 0.20 },
  extreme: { size: 12, targetRatio: 0.20 },
}

// ── Validation & Conflicts ───────────────────────────────────────────────────

export function getTentsConflicts(state: TentsState): TentsConflicts {
  if (!state || !state.grid || !Array.isArray(state.grid) || !state.rowClues || !state.colClues) {
    return { overRows: [], overCols: [], touchingTents: [] }
  }

  const { grid, rows, cols, rowClues, colClues } = state
  if (grid.length === 0 || !grid[0]) return { overRows: [], overCols: [], touchingTents: [] }

  const overRows: number[] = []
  const overCols: number[] = []
  const touchingTents: { r: number; c: number }[] = []
  const overWolfRows: number[] = []
  const overWolfCols: number[] = []
  const invalidWolves: { r: number; c: number }[] = []

  // Check row clues
  for (let r = 0; r < rows; r++) {
    let count = 0
    for (let c = 0; c < cols; c++) {
      if (grid[r]?.[c] === 'tent') count++
    }
    if (count > rowClues[r]) overRows.push(r)
  }

  // Check col clues
  for (let c = 0; c < cols; c++) {
    let count = 0
    for (let r = 0; r < rows; r++) {
      if (grid[r]?.[c] === 'tent') count++
    }
    if (count > colClues[c]) overCols.push(c)
  }

  // Check touching tents and wolves
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const cell = Array.isArray(grid[r]) ? grid[r][c] : null;
      if (cell === 'tent') {
        let isTouching = false
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            if (dr === 0 && dc === 0) continue
            const nr = r + dr
            const nc = c + dc
            if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) {
              if (grid[nr]?.[nc] === 'tent') {
                isTouching = true
              }
            }
          }
        }
        if (isTouching) {
          touchingTents.push({ r, c })
        }
      } else if (cell === 'wolf') {
        let touchesTent = false;
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            if (dr === 0 && dc === 0) continue
            const nr = r + dr
            const nc = c + dc
            if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) {
              if (grid[nr]?.[nc] === 'tent') {
                touchesTent = true;
              }
            }
          }
        }
        if (touchesTent) invalidWolves.push({ r, c });
      }
    }
  }

  if (state.rowWolves && state.colWolves) {
    for (let r = 0; r < rows; r++) {
      let count = 0;
      for (let c = 0; c < cols; c++) {
        if (grid[r]?.[c] === 'wolf') count++;
      }
      if (count > state.rowWolves[r]) overWolfRows.push(r);
    }
    for (let c = 0; c < cols; c++) {
      let count = 0;
      for (let r = 0; r < rows; r++) {
        if (grid[r]?.[c] === 'wolf') count++;
      }
      if (count > state.colWolves[c]) overWolfCols.push(c);
    }
  }

  return { overRows, overCols, touchingTents, invalidWolves, overWolfRows, overWolfCols }
}

export function checkTentsWin(state: TentsState): boolean {
  if (!state || !state.grid || !Array.isArray(state.grid) || !state.rowClues || !state.colClues) {
    return false
  }

  const { grid, rows, cols, rowClues, colClues } = state
  const conflicts = getTentsConflicts(state)

  if (conflicts.touchingTents.length > 0) return false
  if (conflicts.invalidWolves && conflicts.invalidWolves.length > 0) return false

  const tents: [number, number][] = []
  const trees: [number, number][] = []

  for (let r = 0; r < rows; r++) {
    let rowTentCount = 0
    for (let c = 0; c < cols; c++) {
      if (grid[r]?.[c] === 'tent') {
        rowTentCount++
        tents.push([r, c])
      } else if (grid[r]?.[c] === 'tree') {
        trees.push([r, c])
      }
    }
    if (rowTentCount !== rowClues[r]) return false
  }

  for (let c = 0; c < cols; c++) {
    let colTentCount = 0
    for (let r = 0; r < rows; r++) {
      if (grid[r]?.[c] === 'tent') colTentCount++
    }
    if (colTentCount !== colClues[c]) return false
  }

  if (state.rowWolves && state.colWolves) {
    for (let r = 0; r < rows; r++) {
      let rowWolfCount = 0;
      for (let c = 0; c < cols; c++) {
        if (grid[r]?.[c] === 'wolf') {
          rowWolfCount++;
        }
      }
      if (rowWolfCount !== state.rowWolves[r]) return false;
    }
    for (let c = 0; c < cols; c++) {
      let colWolfCount = 0;
      for (let r = 0; r < rows; r++) {
        if (grid[r]?.[c] === 'wolf') colWolfCount++;
      }
      if (colWolfCount !== state.colWolves[c]) return false;
    }
  }

  if (tents.length !== trees.length) return false

  // Bipartite matching to verify exactly 1-to-1 matching between Tents and Trees
  // Adjacency list: tent index -> array of tree indices it is orthogonal to
  const adj: number[][] = Array.from({ length: tents.length }, () => [])
  for (let i = 0; i < tents.length; i++) {
    const [tr, tc] = tents[i]
    for (let j = 0; j < trees.length; j++) {
      const [rr, rc] = trees[j]
      const dist = Math.abs(tr - rr) + Math.abs(tc - rc)
      if (dist === 1) {
        adj[i].push(j)
      }
    }
  }

  const match = new Array(trees.length).fill(-1)
  let matchedCount = 0

  for (let i = 0; i < tents.length; i++) {
    const visited = new Array(trees.length).fill(false)
    if (dfsMatch(i, adj, match, visited)) {
      matchedCount++
    }
  }

  return matchedCount === tents.length
}

function dfsMatch(u: number, adj: number[][], match: number[], visited: boolean[]): boolean {
  for (const v of adj[u]) {
    if (!visited[v]) {
      visited[v] = true
      if (match[v] < 0 || dfsMatch(match[v], adj, match, visited)) {
        match[v] = u
        return true
      }
    }
  }
  return false
}

// ── Generation ───────────────────────────────────────────────────────────────

function shuffle<T>(array: T[]): T[] {
  const arr = [...array]
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

export function generateTentsAndTrees(difficulty: string, isSpooky?: boolean): TentsState {
  const diffKey = difficulty.toLowerCase() as keyof typeof DIFFICULTIES
  const config = DIFFICULTIES[diffKey] ?? DIFFICULTIES.medium
  const { size, targetRatio } = config
  const targetTents = Math.floor(size * size * targetRatio)

  let finalGrid: TentsCell[][] = []
  
  // Greedy randomized backtracking wrapper
  // Generating a highly constrained grid can get stuck. We will try multiple times.
  const MAX_RETRIES = 50
  for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
    const tempGrid: TentsCell[][] = Array.from({ length: size }, () => Array.from({ length: size }, () => 'empty' as TentsCell))
    
    // Check if cell is completely isolated from other tents
    const canPlaceTent = (r: number, c: number) => {
      if (tempGrid[r][c] !== 'empty') return false
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          const nr = r + dr, nc = c + dc
          if (nr >= 0 && nr < size && nc >= 0 && nc < size) {
            if (tempGrid[nr][nc] === 'tent') return false
          }
        }
      }
      return true
    }

    const solve = (placed: number): boolean => {
      if (placed === targetTents) return true

      // Find all valid candidate cells for a tent
      const candidates: [number, number][] = []
      for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
          if (canPlaceTent(r, c)) {
            candidates.push([r, c])
          }
        }
      }

      // If no more candidates, fail
      if (candidates.length === 0) return false

      const shuffledCandidates = shuffle(candidates)
      
      // Limit backtracking width to prevent getting stuck in huge trees
      const width = Math.min(shuffledCandidates.length, 5)

      for (let i = 0; i < width; i++) {
        const [r, c] = shuffledCandidates[i]
        tempGrid[r][c] = 'tent'

        // Find orthogonal neighbors for tree
        const neighbors: [number, number][] = []
        const DIRS = [[-1, 0], [1, 0], [0, -1], [0, 1]]
        for (const [dr, dc] of DIRS) {
          const nr = r + dr, nc = c + dc
          if (nr >= 0 && nr < size && nc >= 0 && nc < size && tempGrid[nr][nc] === 'empty') {
            neighbors.push([nr, nc])
          }
        }

        const shuffledNeighbors = shuffle(neighbors)
        
        for (const [nr, nc] of shuffledNeighbors) {
          tempGrid[nr][nc] = 'tree'
          
          if (solve(placed + 1)) return true
          
          tempGrid[nr][nc] = 'empty' // backtrack tree
        }

        tempGrid[r][c] = 'empty' // backtrack tent
      }

      return false
    }

    if (solve(0)) {
      finalGrid = tempGrid
      break
    }
  }

  // If even after max retries we failed, fallback to whatever we generated (rare)
  if (finalGrid.length === 0) {
    finalGrid = Array.from({ length: size }, () => Array.from({ length: size }, () => 'empty' as TentsCell))
  }

  // Calculate clues based on placed tents
  const rowClues = new Array(size).fill(0)
  const colClues = new Array(size).fill(0)
  
  let rowWolves: number[] | undefined = undefined;
  let colWolves: number[] | undefined = undefined;

  if (isSpooky) {
    rowWolves = new Array(size).fill(0);
    colWolves = new Array(size).fill(0);
    const validWolfCells: [number, number][] = [];
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (finalGrid[r][c] === 'empty') {
          let hasTentNear = false;
          for (let dr = -1; dr <= 1; dr++) {
            for (let dc = -1; dc <= 1; dc++) {
              const nr = r + dr, nc = c + dc;
              if (nr >= 0 && nr < size && nc >= 0 && nc < size) {
                if (finalGrid[nr][nc] === 'tent') {
                  hasTentNear = true;
                }
              }
            }
          }
          if (!hasTentNear) validWolfCells.push([r, c]);
        }
      }
    }

    let numWolvesToPlace = Math.max(1, Math.floor(size * size * 0.1)); // Target 10% of board

    const wolfCells = new Set<string>();
    const shuffledValid = shuffle(validWolfCells); // Randomize safe cells
    
    for (let i = 0; i < Math.min(numWolvesToPlace, shuffledValid.length); i++) {
      const [r, c] = shuffledValid[i];
      wolfCells.add(`${r},${c}`);
    }
    
    for (const key of wolfCells) {
      const [r, c] = key.split(',').map(Number);
      finalGrid[r][c] = 'wolf'; 
      rowWolves[r]++;
      colWolves[c]++;
    }
  }

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const cell = finalGrid[r][c]
      if (cell === 'tent') {
        rowClues[r]++
        colClues[c]++
        finalGrid[r][c] = 'empty' // hide for player
      } else if (cell === 'wolf') {
        finalGrid[r][c] = 'empty' // hide for player
      }
    }
  }

  // Remove tents/wolves for the player to solve
  const playGrid: TentsCell[][] = Array.from({ length: size }, (_, r) =>
    Array.from({ length: size }, (_, c) => {
      return (Array.isArray(finalGrid[r]) && finalGrid[r][c] === 'tree') ? 'tree' : 'empty'
    })
  )

  return {
    grid: playGrid,
    rows: size,
    cols: size,
    rowClues,
    colClues,
    rowWolves,
    colWolves,
    gameType: 'tents-and-trees',
  }
}
