export type QueensCell = {
  regionId: number
  hasQueen: boolean
  isCrossed: boolean // user marker for empty
  isDark?: boolean
}

export type QueensState = {
  grid: QueensCell[][]
  width: number
  height: number
}

export const DIFFICULTIES = {
  easy: { size: 6 },
  medium: { size: 8 },
  hard: { size: 10 },
  extreme: { size: 12 },
}

export function generateQueens(difficulty: string, isSpooky?: boolean): QueensState {
  const diffLower = difficulty.toLowerCase() as keyof typeof DIFFICULTIES
  const { size } = DIFFICULTIES[diffLower] || DIFFICULTIES.medium
  
  let success = false
  let grid: QueensCell[][] = []
  
  while (!success) {
    grid = Array(size).fill(0).map(() => 
      Array(size).fill(0).map(() => ({ regionId: -1, hasQueen: false, isCrossed: false, isDark: false }))
    )
    
    // 1. Place N queens (1 per row, 1 per col, no touching)
    const queens: [number, number][] = []
    
    const placeQueens = (r: number): boolean => {
      if (r === size) return true
      
      const cols = Array.from({length: size}, (_, i) => i).sort(() => Math.random() - 0.5)
      
      for (const c of cols) {
        // check column
        let ok = true
        for (let i = 0; i < r; i++) {
          if (grid[i][c].hasQueen) { ok = false; break; }
        }
        if (!ok) continue
        
        // check diagonals & touching
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            if (dr === 0 && dc === 0) continue
            const nr = r + dr, nc = c + dc
            if (nr >= 0 && nr < size && nc >= 0 && nc < size) {
              if (grid[nr][nc].hasQueen) { ok = false; break; }
            }
          }
          if (!ok) break
        }
        if (!ok) continue
        
        grid[r][c].hasQueen = true
        queens.push([r, c])
        if (placeQueens(r + 1)) return true
        
        grid[r][c].hasQueen = false
        queens.pop()
      }
      return false
    }
    
    if (!placeQueens(0)) continue // try again if placement fails (should be rare)
    
    // 2. Grow regions around queens
    for (let i = 0; i < size; i++) {
      const [r, c] = queens[i]
      grid[r][c].regionId = i
    }
    
    // We use a frontier-based randomized flood fill
    let unassigned = size * size - size
    let stuck = false
    
    // Initialize frontiers for each region
    const frontiers: [number, number][][] = Array.from({length: size}, () => [])
    for (let i = 0; i < size; i++) {
      const [r, c] = queens[i]
      for (const [dr, dc] of [[0,1],[1,0],[0,-1],[-1,0]]) {
        const nr = r + dr, nc = c + dc
        if (nr >= 0 && nr < size && nc >= 0 && nc < size) {
          frontiers[i].push([nr, nc])
        }
      }
    }
    
    while (unassigned > 0) {
      // Pick a random region that has frontier
      const activeRegions = []
      for (let i = 0; i < size; i++) {
        // filter out already assigned from frontier
        frontiers[i] = frontiers[i].filter(([fr, fc]) => grid[fr][fc].regionId === -1)
        if (frontiers[i].length > 0) activeRegions.push(i)
      }
      
      if (activeRegions.length === 0) {
        // If there are still unassigned cells but no frontiers, it's stuck. 
        // This can happen if a region is completely walled off.
        stuck = true
        break
      }
      
      const rIdx = activeRegions[Math.floor(Math.random() * activeRegions.length)]
      const front = frontiers[rIdx]
      const cellIdx = Math.floor(Math.random() * front.length)
      const [r, c] = front[cellIdx]
      
      // Assign cell to region
      grid[r][c].regionId = rIdx
      unassigned--
      front.splice(cellIdx, 1)
      
      // Add new neighbors to frontier
      for (const [dr, dc] of [[0,1],[1,0],[0,-1],[-1,0]]) {
        const nr = r + dr, nc = c + dc
        if (nr >= 0 && nr < size && nc >= 0 && nc < size && grid[nr][nc].regionId === -1) {
          frontiers[rIdx].push([nr, nc])
        }
      }
    }
    
    if (!stuck) {
      success = true
      
      if (isSpooky) {
        const numDark = Math.max(2, Math.floor(size * size * 0.05))
        let placedDark = 0
        let attempts = 0
        while (placedDark < numDark && attempts < 100) {
          attempts++
          const dr = Math.floor(Math.random() * size)
          const dc = Math.floor(Math.random() * size)
          let valid = true
          for (let r = 0; r < size; r++) {
            for (let c = 0; c < size; c++) {
              if (grid[r][c].hasQueen) {
                if (Math.abs(r - dr) <= 1 && Math.abs(c - dc) <= 1) {
                  valid = false
                }
              }
            }
          }
          if (valid && !grid[dr][dc].isDark) {
            grid[dr][dc].isDark = true
            placedDark++
          }
        }
      }
      
      // Clear queens for the player
      for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
          grid[r][c].hasQueen = false
        }
      }
    }
  }
  
  return { grid, width: size, height: size }
}

export function getQueensConflicts(state: QueensState): Set<string> {
  const conflicts = new Set<string>()
  const size = state.width
  const g = state.grid
  
  // Row limits
  for (let r = 0; r < size; r++) {
    const queens = []
    for (let c = 0; c < size; c++) {
      if (g[r][c].hasQueen) queens.push([r, c])
    }
    if (queens.length > 1) {
      for (const [cr, cc] of queens) conflicts.add(`${cr},${cc}`)
    }
  }
  
  // Col limits
  for (let c = 0; c < size; c++) {
    const queens = []
    for (let r = 0; r < size; r++) {
      if (g[r][c].hasQueen) queens.push([r, c])
    }
    if (queens.length > 1) {
      for (const [cr, cc] of queens) conflicts.add(`${cr},${cc}`)
    }
  }
  
  // Region limits
  const regionQueens: [number, number][][] = Array.from({length: size}, () => [])
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (g[r][c].hasQueen) {
        const rId = g[r][c].regionId
        if (rId >= 0 && rId < size) {
          regionQueens[rId].push([r, c])
        }
      }
    }
  }
  for (let i = 0; i < size; i++) {
    if (regionQueens[i].length > 1) {
      for (const [cr, cc] of regionQueens[i]) conflicts.add(`${cr},${cc}`)
    }
  }
  
  // No touching
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (g[r][c].hasQueen) {
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            if (dr === 0 && dc === 0) continue
            const nr = r + dr, nc = c + dc
            if (nr >= 0 && nr < size && nc >= 0 && nc < size && g[nr][nc].hasQueen) {
              conflicts.add(`${r},${c}`)
              conflicts.add(`${nr},${nc}`)
            }
          }
        }
        
        // Check for isDark conflicts
        let darkConflict = false
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            const nr = r + dr, nc = c + dc
            if (nr >= 0 && nr < size && nc >= 0 && nc < size) {
              if (g[nr][nc].isDark) {
                darkConflict = true
              }
            }
          }
        }
        if (darkConflict) conflicts.add(`${r},${c}`)
      }
    }
  }
  
  return conflicts
}

export function checkQueensWin(state: QueensState): boolean {
  let count = 0
  for (let r = 0; r < state.height; r++) {
    for (let c = 0; c < state.width; c++) {
      if (state.grid[r][c].hasQueen) count++
    }
  }
  if (count !== state.width) return false // exactly N queens
  
  return getQueensConflicts(state).size === 0
}
