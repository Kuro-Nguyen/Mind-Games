export type BinairoCell = {
  value: 0 | 1 | null
  isInitial: boolean
}

export type BinairoState = {
  grid: BinairoCell[][]
  hClues: ('same' | 'diff' | null)[][]
  vClues: ('same' | 'diff' | null)[][]
  width: number
  height: number
}

export const DIFFICULTIES = {
  easy: { size: 6, targetClues: 15 },
  medium: { size: 8, targetClues: 25 },
  hard: { size: 10, targetClues: 35 },
  extreme: { size: 12, targetClues: 50 },
}

export function generateBinairo(difficulty: string): BinairoState {
  const diffLower = difficulty.toLowerCase() as keyof typeof DIFFICULTIES
  const { size } = DIFFICULTIES[diffLower] || DIFFICULTIES.medium
  
  let grid: number[][] = []
  
  // 1. Generate full valid grid
  const generateFull = (g: number[][], r: number, c: number, attempts: {count: number}): boolean => {
    attempts.count++
    if (attempts.count > 5000) return false // Early exit on deep recursion

    if (r === size) return true
    
    let nextR = r, nextC = c + 1
    if (nextC === size) {
      nextR = r + 1
      nextC = 0
    }
    
    let row0 = 0, row1 = 0, col0 = 0, col1 = 0
    for (let i = 0; i < c; i++) {
      if (g[r][i] === 0) row0++
      if (g[r][i] === 1) row1++
    }
    for (let i = 0; i < r; i++) {
      if (g[i][c] === 0) col0++
      if (g[i][c] === 1) col1++
    }
    
    const maxHalf = size / 2
    const options = Math.random() < 0.5 ? [0, 1] : [1, 0]
    
    for (const val of options) {
      if (val === 0 && (row0 >= maxHalf || col0 >= maxHalf)) continue
      if (val === 1 && (row1 >= maxHalf || col1 >= maxHalf)) continue
      
      if (c >= 2 && g[r][c-1] === val && g[r][c-2] === val) continue
      if (r >= 2 && g[r-1][c] === val && g[r-2][c] === val) continue
      
      // Early duplicate row check
      if (c === size - 1) {
        let isDuplicateRow = false
        for (let i = 0; i < r; i++) {
          let match = true
          for (let j = 0; j < size - 1; j++) {
            if (g[i][j] !== g[r][j]) { match = false; break }
          }
          if (match && g[i][size - 1] === val) { isDuplicateRow = true; break }
        }
        if (isDuplicateRow) continue
      }

      // Early duplicate col check
      if (r === size - 1) {
        let isDuplicateCol = false
        for (let i = 0; i < c; i++) {
          let match = true
          for (let j = 0; j < size - 1; j++) {
            if (g[j][i] !== g[j][c]) { match = false; break }
          }
          if (match && g[size - 1][i] === val) { isDuplicateCol = true; break }
        }
        if (isDuplicateCol) continue
      }
      
      g[r][c] = val
      if (generateFull(g, nextR, nextC, attempts)) return true
      g[r][c] = -1
    }
    
    return false
  }

  let success = false
  let outerAttempts = 0
  while (!success && outerAttempts < 100) {
    outerAttempts++
    grid = Array(size).fill(0).map(() => Array(size).fill(-1))
    success = generateFull(grid, 0, 0, {count: 0})
  }

  if (!success) {
    // Fallback: A generic valid pattern if random generation gets consistently unlucky
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const shift = (r * 2 + Math.floor(r / 2)) % size
        grid[r][c] = Math.floor((c + shift) % 4 / 2)
      }
    }
  }

  // 2. Initialize clues and puzzle cells
  const hClues: ('same' | 'diff' | null)[][] = Array(size).fill(null).map(() => Array(size - 1).fill(null))
  const vClues: ('same' | 'diff' | null)[][] = Array(size - 1).fill(null).map(() => Array(size).fill(null))
  
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size - 1; c++) {
      hClues[r][c] = grid[r][c] === grid[r][c+1] ? 'same' : 'diff'
    }
  }
  for (let r = 0; r < size - 1; r++) {
    for (let c = 0; c < size; c++) {
      vClues[r][c] = grid[r][c] === grid[r+1][c] ? 'same' : 'diff'
    }
  }

  const puzzle: BinairoCell[][] = grid.map(() => 
    Array(size).fill(0).map(() => ({ value: null, isInitial: false }))
  )
  
  // Keep more initial cells to make it easier
  const initialCellsCount = Math.floor(size * 1.5)
  let cellsKept = 0
  while (cellsKept < initialCellsCount) {
    const r = Math.floor(Math.random() * size)
    const c = Math.floor(Math.random() * size)
    if (!puzzle[r][c].isInitial) {
      puzzle[r][c] = { value: grid[r][c] as 0|1, isInitial: true }
      cellsKept++
    }
  }

  // 3. Solver for uniqueness check
  const solveCount = (g: BinairoCell[][], hc: ('same' | 'diff' | null)[][], vc: ('same' | 'diff' | null)[][], r: number, c: number, count: {val: number}, attempts: {val: number}): void => {
    attempts.val++
    if (attempts.val > 10000) {
      count.val = 2 // Treat as non-unique if it takes too long to avoid freezing
      return
    }
    if (count.val >= 2) return
    
    if (r === size) {
      count.val++
      return
    }
    
    let nextR = r, nextC = c + 1
    if (nextC === size) {
      nextR = r + 1
      nextC = 0
    }
    
    if (g[r][c].value !== null) {
      // Early duplicate row check for pre-filled cells
      if (c === size - 1) {
        let isDuplicateRow = false
        for (let i = 0; i < r; i++) {
          let match = true
          for (let j = 0; j < size; j++) {
            if (g[i][j].value !== g[r][j].value) { match = false; break }
          }
          if (match) { isDuplicateRow = true; break }
        }
        if (isDuplicateRow) return
      }
      
      // Early duplicate col check for pre-filled cells
      if (r === size - 1) {
        let isDuplicateCol = false
        for (let i = 0; i < c; i++) {
          let match = true
          for (let j = 0; j < size; j++) {
            if (g[j][i].value !== g[j][c].value) { match = false; break }
          }
          if (match) { isDuplicateCol = true; break }
        }
        if (isDuplicateCol) return
      }
      
      // Check existing value against clues
      if (c > 0 && hc[r][c-1] !== null) {
        const isSame = g[r][c].value === g[r][c-1].value
        if ((hc[r][c-1] === 'same' && !isSame) || (hc[r][c-1] === 'diff' && isSame)) return
      }
      if (r > 0 && vc[r-1][c] !== null) {
        const isSame = g[r][c].value === g[r-1][c].value
        if ((vc[r-1][c] === 'same' && !isSame) || (vc[r-1][c] === 'diff' && isSame)) return
      }
      solveCount(g, hc, vc, nextR, nextC, count, attempts)
      return
    }
    
    const maxHalf = size / 2
    for (const val of [0, 1]) {
      let rowC = 0, colC = 0
      for (let i = 0; i < size; i++) {
        if (g[r][i].value === val) rowC++
        if (g[i][c].value === val) colC++
      }
      if (rowC >= maxHalf || colC >= maxHalf) continue
      
      let canPlace = true
      if (c >= 2 && g[r][c-1].value === val && g[r][c-2].value === val) canPlace = false
      if (c >= 1 && c < size - 1 && g[r][c-1].value === val && g[r][c+1].value === val) canPlace = false
      if (c < size - 2 && g[r][c+1].value === val && g[r][c+2].value === val) canPlace = false
      if (!canPlace) continue
      
      canPlace = true
      if (r >= 2 && g[r-1][c].value === val && g[r-2][c].value === val) canPlace = false
      if (r >= 1 && r < size - 1 && g[r-1][c].value === val && g[r+1][c].value === val) canPlace = false
      if (r < size - 2 && g[r+1][c].value === val && g[r+2][c].value === val) canPlace = false
      if (!canPlace) continue
      
      // Check clues
      if (c > 0 && hc[r][c-1] !== null) {
        const isSame = val === g[r][c-1].value
        if ((hc[r][c-1] === 'same' && !isSame) || (hc[r][c-1] === 'diff' && isSame)) continue
      }
      if (r > 0 && vc[r-1][c] !== null) {
        const isSame = val === g[r-1][c].value
        if ((vc[r-1][c] === 'same' && !isSame) || (vc[r-1][c] === 'diff' && isSame)) continue
      }
      
      g[r][c].value = val as 0|1
      
      // Early duplicate row check
      let isDuplicateRow = false
      if (c === size - 1) {
        for (let i = 0; i < r; i++) {
          let match = true
          for (let j = 0; j < size; j++) {
            if (g[i][j].value !== g[r][j].value) { match = false; break }
          }
          if (match) { isDuplicateRow = true; break }
        }
      }
      
      // Early duplicate col check
      let isDuplicateCol = false
      if (!isDuplicateRow && r === size - 1) {
        for (let i = 0; i < c; i++) {
          let match = true
          for (let j = 0; j < size; j++) {
            if (g[j][i].value !== g[j][c].value) { match = false; break }
          }
          if (match) { isDuplicateCol = true; break }
        }
      }

      if (!isDuplicateRow && !isDuplicateCol) {
        solveCount(g, hc, vc, nextR, nextC, count, attempts)
      }
      g[r][c].value = null
    }
  }

  // 4. Remove clues
  const cluesList: {type: 'h'|'v', r: number, c: number}[] = []
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size - 1; c++) cluesList.push({type: 'h', r, c})
  }
  for (let r = 0; r < size - 1; r++) {
    for (let c = 0; c < size; c++) cluesList.push({type: 'v', r, c})
  }
  cluesList.sort(() => Math.random() - 0.5)
  
  const targetClues = DIFFICULTIES[diffLower]?.targetClues || 25
  let currentClues = cluesList.length

  for (const clue of cluesList) {
    if (currentClues <= targetClues) break
    
    const backup = clue.type === 'h' ? hClues[clue.r][clue.c] : vClues[clue.r][clue.c]
    if (clue.type === 'h') hClues[clue.r][clue.c] = null
    else vClues[clue.r][clue.c] = null
    
    const count = {val: 0}
    solveCount(puzzle, hClues, vClues, 0, 0, count, {val: 0})
    
    if (count.val !== 1) {
      if (clue.type === 'h') hClues[clue.r][clue.c] = backup
      else vClues[clue.r][clue.c] = backup
    } else {
      currentClues--
    }
  }
  
  return { grid: puzzle, hClues, vClues, width: size, height: size }
}

export function getBinairoConflicts(state: BinairoState): Set<string> {
  const conflicts = new Set<string>()
  const size = state.width
  const g = state.grid

  for (let r = 0; r < size; r++) {
    let row0 = 0, row1 = 0
    for (let c = 0; c < size; c++) {
      if (g[r][c].value === 0) row0++
      if (g[r][c].value === 1) row1++
      
      if (c >= 2) {
        if (g[r][c].value !== null && g[r][c-1].value === g[r][c].value && g[r][c-2].value === g[r][c].value) {
          conflicts.add(`${r},${c}`)
          conflicts.add(`${r},${c-1}`)
          conflicts.add(`${r},${c-2}`)
        }
      }
      
      // Horizontal clues
      if (c < size - 1 && state.hClues && state.hClues[r] && state.hClues[r][c] !== null) {
        const v1 = g[r][c].value
        const v2 = g[r][c+1].value
        if (v1 !== null && v2 !== null) {
          const isSame = v1 === v2
          if ((state.hClues[r][c] === 'same' && !isSame) || (state.hClues[r][c] === 'diff' && isSame)) {
            conflicts.add(`${r},${c}`)
            conflicts.add(`${r},${c+1}`)
          }
        }
      }
      
      // Vertical clues
      if (r < size - 1 && state.vClues && state.vClues[r] && state.vClues[r][c] !== null) {
        const v1 = g[r][c].value
        const v2 = g[r+1][c].value
        if (v1 !== null && v2 !== null) {
          const isSame = v1 === v2
          if ((state.vClues[r][c] === 'same' && !isSame) || (state.vClues[r][c] === 'diff' && isSame)) {
            conflicts.add(`${r},${c}`)
            conflicts.add(`${r+1},${c}`)
          }
        }
      }
    }
    if (row0 > size / 2 || row1 > size / 2) {
      for (let c = 0; c < size; c++) {
        if (g[r][c].value !== null) conflicts.add(`${r},${c}`)
      }
    }
  }

  for (let c = 0; c < size; c++) {
    let col0 = 0, col1 = 0
    for (let r = 0; r < size; r++) {
      if (g[r][c].value === 0) col0++
      if (g[r][c].value === 1) col1++
      
      if (r >= 2) {
        if (g[r][c].value !== null && g[r-1][c].value === g[r][c].value && g[r-2][c].value === g[r][c].value) {
          conflicts.add(`${r},${c}`)
          conflicts.add(`${r-1},${c}`)
          conflicts.add(`${r-2},${c}`)
        }
      }
    }
    if (col0 > size / 2 || col1 > size / 2) {
      for (let r = 0; r < size; r++) {
        if (g[r][c].value !== null) conflicts.add(`${r},${c}`)
      }
    }
  }

  const rowMap = new Map<string, number[]>()
  for (let r = 0; r < size; r++) {
    let complete = true
    const rowValues = []
    for (let c = 0; c < size; c++) {
      if (g[r][c].value === null) {
        complete = false
        break
      }
      rowValues.push(g[r][c].value)
    }
    if (complete) {
      const str = rowValues.join(',')
      if (!rowMap.has(str)) rowMap.set(str, [])
      rowMap.get(str)!.push(r)
    }
  }
  for (const [, rows] of rowMap) {
    if (rows.length > 1) {
      for (const r of rows) {
        for (let c = 0; c < size; c++) conflicts.add(`${r},${c}`)
      }
    }
  }

  const colMap = new Map<string, number[]>()
  for (let c = 0; c < size; c++) {
    let complete = true
    const colValues = []
    for (let r = 0; r < size; r++) {
      if (g[r][c].value === null) {
        complete = false
        break
      }
      colValues.push(g[r][c].value)
    }
    if (complete) {
      const str = colValues.join(',')
      if (!colMap.has(str)) colMap.set(str, [])
      colMap.get(str)!.push(c)
    }
  }
  for (const [, cols] of colMap) {
    if (cols.length > 1) {
      for (const c of cols) {
        for (let r = 0; r < size; r++) conflicts.add(`${r},${c}`)
      }
    }
  }

  return conflicts
}

export function checkBinairoWin(state: BinairoState): boolean {
  if (!state || !state.grid || !state.grid.length) return false;
  
  const height = state.height || state.grid.length;
  const width = state.width || (state.grid[0] ? state.grid[0].length : 0);

  for (let r = 0; r < height; r++) {
    for (let c = 0; c < width; c++) {
      const val = state.grid[r][c].value;
      if (val === null || val === undefined) return false;
    }
  }
  return getBinairoConflicts(state).size === 0;
}

