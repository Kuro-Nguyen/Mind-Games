export type KakuroCell = 
  | { type: 'black'; down: number | null; right: number | null }
  | { type: 'white'; value: number | null }

export type KakuroState = {
  grid: KakuroCell[][]
  width: number
  height: number
}

export const DIFFICULTIES = {
  easy: { size: 5, fillRatio: 0.7 },
  medium: { size: 7, fillRatio: 0.65 },
  hard: { size: 9, fillRatio: 0.6 },
  extreme: { size: 11, fillRatio: 0.55 },
}

export function generateKakuro(difficulty: string): KakuroState {
  const diffLower = difficulty.toLowerCase() as keyof typeof DIFFICULTIES
  const { size, fillRatio } = DIFFICULTIES[diffLower] || DIFFICULTIES.medium
  
  let layout: boolean[][] = []
  let success = false
  
  let values: number[][] = []
  
  function isValid(r: number, c: number, v: number): boolean {
    // Check horizontal
    let curC = c - 1
    while (curC > 0 && layout[r][curC]) {
      if (values[r][curC] === v) return false
      curC--
    }
    curC = c + 1
    while (curC < size && layout[r][curC]) {
      if (values[r][curC] === v) return false
      curC++
    }
    // Check vertical
    let curR = r - 1
    while (curR > 0 && layout[curR][c]) {
      if (values[curR][c] === v) return false
      curR--
    }
    curR = r + 1
    while (curR < size && layout[curR][c]) {
      if (values[curR][c] === v) return false
      curR++
    }
    return true
  }
  
  function solve(r: number, c: number): boolean {
    if (r === size) return true
    if (c === size) return solve(r + 1, 1)
    if (!layout[r][c]) return solve(r, c + 1)
    
    const nums = [1,2,3,4,5,6,7,8,9].sort(() => Math.random() - 0.5)
    for (const n of nums) {
      if (isValid(r, c, n)) {
        values[r][c] = n
        if (solve(r, c + 1)) return true
      }
    }
    values[r][c] = 0
    return false
  }

  // Create a layout (true = white, false = black)
  while (!success) {
    layout = Array(size).fill(0).map(() => Array(size).fill(false))
    for (let r = 1; r < size; r++) {
      for (let c = 1; c < size; c++) {
        if (Math.random() < fillRatio) layout[r][c] = true
      }
    }
    
    // Ensure symmetry for aesthetics
    for (let r = 1; r < size; r++) {
      for (let c = 1; c < size; c++) {
        layout[size - 1 - r][size - 1 - c] = layout[r][c]
      }
    }
    
    // Remove isolated white cells (length 1 runs)
    let valid = true
    for (let r = 1; r < size; r++) {
      for (let c = 1; c < size; c++) {
        if (layout[r][c]) {
          const horizRun = (layout[r][c-1] || layout[r][c+1])
          const vertRun = ((layout[r-1] && layout[r-1][c]) || (layout[r+1] && layout[r+1][c]))
          if (!horizRun || !vertRun) {
            layout[r][c] = false
          }
        }
      }
    }
    
    // Ensure no run exceeds 9
    let maxRun = 0
    for (let r = 1; r < size; r++) {
      let run = 0
      for (let c = 1; c < size; c++) {
        if (layout[r][c]) run++
        else run = 0
        maxRun = Math.max(maxRun, run)
      }
    }
    for (let c = 1; c < size; c++) {
      let run = 0
      for (let r = 1; r < size; r++) {
        if (layout[r][c]) run++
        else run = 0
        maxRun = Math.max(maxRun, run)
      }
    }
    if (maxRun > 9) valid = false
    
    // Ensure all white cells are connected (flood fill)
    let whiteCount = 0
    let startR = -1, startC = -1
    for (let r = 1; r < size; r++) {
      for (let c = 1; c < size; c++) {
        if (layout[r][c]) {
          whiteCount++
          if (startR === -1) { startR = r; startC = c }
        }
      }
    }
    
    if (valid && whiteCount > 0) {
      const visited = new Set<string>()
      const q = [[startR, startC]]
      visited.add(`${startR},${startC}`)
      while (q.length > 0) {
        const [r, c] = q.shift()!
        const dirs = [[0,1], [1,0], [0,-1], [-1,0]]
        for (const [dr, dc] of dirs) {
          const nr = r + dr, nc = c + dc
          if (nr > 0 && nr < size && nc > 0 && nc < size && layout[nr][nc] && !visited.has(`${nr},${nc}`)) {
            visited.add(`${nr},${nc}`)
            q.push([nr, nc])
          }
        }
      }
      if (visited.size === whiteCount) {
        // Build values array
        values = Array(size).fill(0).map(() => Array(size).fill(0))
        if (solve(1, 1)) {
          success = true
        }
      }
    }
  }
  
  // Build grid with clues
  const grid: KakuroCell[][] = Array(size).fill(null).map(() => Array(size).fill(null))
  
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (layout[r]?.[c]) {
        grid[r][c] = { type: 'white', value: null }
      } else {
        // Calculate down
        let downSum: number | null = null
        if (r + 1 < size && layout[r + 1]?.[c]) {
          downSum = 0
          let cur = r + 1
          while (cur < size && layout[cur]?.[c]) {
            downSum += values[cur][c]
            cur++
          }
        }
        
        // Calculate right
        let rightSum: number | null = null
        if (c + 1 < size && layout[r]?.[c + 1]) {
          rightSum = 0
          let cur = c + 1
          while (cur < size && layout[r]?.[cur]) {
            rightSum += values[r][cur]
            cur++
          }
        }
        
        grid[r][c] = { type: 'black', down: downSum, right: rightSum }
      }
    }
  }
  
  return { grid, width: size, height: size }
}

export function checkKakuroWin(grid: KakuroCell[][]): boolean {
  // Check if all white cells are filled and satisfy sums without duplicates
  for (let r = 0; r < grid.length; r++) {
    for (let c = 0; c < grid[r].length; c++) {
      const cell = grid[r][c]
      if (cell.type === 'white') {
        if (cell.value === null || cell.value === 0) return false
      } else if (cell.type === 'black') {
        if (cell.right !== null) {
          let sum = 0
          const seen = new Set<number>()
          let cur = c + 1
          while (cur < grid[r].length && grid[r][cur].type === 'white') {
            const v = (grid[r][cur] as Extract<KakuroCell, { type: 'white' }>).value
            if (!v) return false
            if (seen.has(v)) return false
            seen.add(v)
            sum += v
            cur++
          }
          if (sum !== cell.right) return false
        }
        
        if (cell.down !== null) {
          let sum = 0
          const seen = new Set<number>()
          let cur = r + 1
          while (cur < grid.length && grid[cur][c].type === 'white') {
            const v = (grid[cur][c] as Extract<KakuroCell, { type: 'white' }>).value
            if (!v) return false
            if (seen.has(v)) return false
            seen.add(v)
            sum += v
            cur++
          }
          if (sum !== cell.down) return false
        }
      }
    }
  }
  return true
}

// Get conflicting cells to highlight them
export function getKakuroConflicts(grid: KakuroCell[][]): Set<string> {
  const conflicts = new Set<string>()
  
  for (let r = 0; r < grid.length; r++) {
    for (let c = 0; c < grid[r].length; c++) {
      const cell = grid[r][c]
      if (cell.type === 'black') {
        if (cell.right !== null) {
          let sum = 0
          const seen = new Map<number, string[]>()
          let cur = c + 1
          let allFilled = true
          const runCells: string[] = []
          while (cur < grid[r].length && grid[r][cur].type === 'white') {
            const v = (grid[r][cur] as Extract<KakuroCell, { type: 'white' }>).value
            const pos = `${r},${cur}`
            runCells.push(pos)
            if (v) {
              sum += v
              if (!seen.has(v)) seen.set(v, [])
              seen.get(v)!.push(pos)
            } else {
              allFilled = false
            }
            cur++
          }
          
          for (const [v, positions] of seen.entries()) {
            if (positions.length > 1) {
              positions.forEach(p => conflicts.add(p))
            }
          }
          
          if (allFilled && sum !== cell.right) {
            runCells.forEach(p => conflicts.add(p))
          } else if (sum > cell.right) {
            runCells.forEach(p => conflicts.add(p))
          }
        }
        
        if (cell.down !== null) {
          let sum = 0
          const seen = new Map<number, string[]>()
          let cur = r + 1
          let allFilled = true
          const runCells: string[] = []
          while (cur < grid.length && grid[cur][c].type === 'white') {
            const v = (grid[cur][c] as Extract<KakuroCell, { type: 'white' }>).value
            const pos = `${cur},${c}`
            runCells.push(pos)
            if (v) {
              sum += v
              if (!seen.has(v)) seen.set(v, [])
              seen.get(v)!.push(pos)
            } else {
              allFilled = false
            }
            cur++
          }
          
          for (const [v, positions] of seen.entries()) {
            if (positions.length > 1) {
              positions.forEach(p => conflicts.add(p))
            }
          }
          
          if (allFilled && sum !== cell.down) {
            runCells.forEach(p => conflicts.add(p))
          } else if (sum > cell.down) {
            runCells.forEach(p => conflicts.add(p))
          }
        }
      }
    }
  }
  
  return conflicts
}
