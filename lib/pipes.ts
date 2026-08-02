export type PipeCell = {
  id: string
  baseTop: boolean
  baseRight: boolean
  baseBottom: boolean
  baseLeft: boolean
  rotation: number // Visual rotation in degrees (0, 90, 180, 270, 360, etc.)
}

export type PipesState = {
  grid: PipeCell[][]
  width: number
  height: number
}

export const DIFFICULTIES = {
  easy: { width: 5, height: 5, extraEdgeProb: 0.05 },
  medium: { width: 7, height: 7, extraEdgeProb: 0.1 },
  hard: { width: 10, height: 10, extraEdgeProb: 0.15 },
  extreme: { width: 15, height: 15, extraEdgeProb: 0.2 },
}

export function getCurrentConnections(cell: PipeCell) {
  // Normalize rotation to 0, 1, 2, 3 (number of 90-degree clockwise turns)
  const turns = ((cell.rotation % 360) + 360) % 360 / 90
  
  let top = cell.baseTop
  let right = cell.baseRight
  let bottom = cell.baseBottom
  let left = cell.baseLeft

  for (let i = 0; i < turns; i++) {
    const temp = top
    top = left
    left = bottom
    bottom = right
    right = temp
  }

  return { top, right, bottom, left }
}

export function rotatePipe(cell: PipeCell): PipeCell {
  return {
    ...cell,
    rotation: cell.rotation + 90
  }
}

export function generatePipes(difficulty: string): PipesState {
  const diffLower = difficulty.toLowerCase() as keyof typeof DIFFICULTIES
  const { width, height, extraEdgeProb } = DIFFICULTIES[diffLower] || DIFFICULTIES.medium
  
  // Initialize empty grid
  const grid: PipeCell[][] = Array.from({ length: height }, (_, r) => 
    Array.from({ length: width }, (_, c) => ({
      id: `${r}-${c}`,
      baseTop: false,
      baseRight: false,
      baseBottom: false,
      baseLeft: false,
      rotation: 0
    }))
  )

  // Randomized DFS to generate a spanning tree
  const visited = Array.from({ length: height }, () => Array(width).fill(false))
  const stack: {r: number, c: number}[] = []
  
  let startR = Math.floor(Math.random() * height)
  let startC = Math.floor(Math.random() * width)
  visited[startR][startC] = true
  stack.push({ r: startR, c: startC })

  const DIRS = [
    { dr: -1, dc: 0, dir: 'top', opp: 'bottom' },
    { dr: 0, dc: 1, dir: 'right', opp: 'left' },
    { dr: 1, dc: 0, dir: 'bottom', opp: 'top' },
    { dr: 0, dc: -1, dir: 'left', opp: 'right' }
  ]

  while (stack.length > 0) {
    const curr = stack[stack.length - 1]
    const { r, c } = curr
    
    // Find unvisited neighbors
    const neighbors = []
    for (const d of DIRS) {
      const nr = r + d.dr
      const nc = c + d.dc
      if (nr >= 0 && nr < height && nc >= 0 && nc < width && !visited[nr][nc]) {
        neighbors.push({ ...d, nr, nc })
      }
    }

    if (neighbors.length > 0) {
      // Pick random neighbor
      const next = neighbors[Math.floor(Math.random() * neighbors.length)]
      
      // Carve path
      if (next.dir === 'top') { grid[r][c].baseTop = true; grid[next.nr][next.nc].baseBottom = true; }
      if (next.dir === 'right') { grid[r][c].baseRight = true; grid[next.nr][next.nc].baseLeft = true; }
      if (next.dir === 'bottom') { grid[r][c].baseBottom = true; grid[next.nr][next.nc].baseTop = true; }
      if (next.dir === 'left') { grid[r][c].baseLeft = true; grid[next.nr][next.nc].baseRight = true; }

      visited[next.nr][next.nc] = true
      stack.push({ r: next.nr, c: next.nc })
    } else {
      // Backtrack
      stack.pop()
    }
  }

  // Add some extra random loops to increase difficulty
  for (let r = 0; r < height; r++) {
    for (let c = 0; c < width; c++) {
      if (c < width - 1 && Math.random() < extraEdgeProb && !grid[r][c].baseRight) {
        grid[r][c].baseRight = true
        grid[r][c + 1].baseLeft = true
      }
      if (r < height - 1 && Math.random() < extraEdgeProb && !grid[r][c].baseBottom) {
        grid[r][c].baseBottom = true
        grid[r + 1][c].baseTop = true
      }
    }
  }

  // Scramble rotations
  for (let r = 0; r < height; r++) {
    for (let c = 0; c < width; c++) {
      grid[r][c].rotation = Math.floor(Math.random() * 4) * 90
    }
  }
  
  return { grid, width, height }
}

export function checkPipesWin(state: PipesState): boolean {
  const { grid, width, height } = state
  
  // 1. Check for open ends / perfect connections
  for (let r = 0; r < height; r++) {
    for (let c = 0; c < width; c++) {
      const conn = getCurrentConnections(grid[r][c])
      
      if (conn.top) {
        if (r === 0 || !getCurrentConnections(grid[r - 1][c]).bottom) return false
      }
      if (conn.right) {
        if (c === width - 1 || !getCurrentConnections(grid[r][c + 1]).left) return false
      }
      if (conn.bottom) {
        if (r === height - 1 || !getCurrentConnections(grid[r + 1][c]).top) return false
      }
      if (conn.left) {
        if (c === 0 || !getCurrentConnections(grid[r][c - 1]).right) return false
      }
    }
  }
  
  // 2. Check for single network (flood fill)
  const visited = new Set<string>()
  const stack = [[0, 0]]
  visited.add('0,0')
  
  while (stack.length > 0) {
    const [r, c] = stack.pop()!
    const conn = getCurrentConnections(grid[r][c])
    
    if (conn.top && r > 0 && !visited.has(`${r - 1},${c}`)) {
      visited.add(`${r - 1},${c}`)
      stack.push([r - 1, c])
    }
    if (conn.right && c < width - 1 && !visited.has(`${r},${c + 1}`)) {
      visited.add(`${r},${c + 1}`)
      stack.push([r, c + 1])
    }
    if (conn.bottom && r < height - 1 && !visited.has(`${r + 1},${c}`)) {
      visited.add(`${r + 1},${c}`)
      stack.push([r + 1, c])
    }
    if (conn.left && c > 0 && !visited.has(`${r},${c - 1}`)) {
      visited.add(`${r},${c - 1}`)
      stack.push([r, c - 1])
    }
  }
  
  return visited.size === (width * height)
}

export function getPipesConflicts(state: PipesState): Set<string> {
  const conflicts = new Set<string>()
  const { grid, width, height } = state
  
  for (let r = 0; r < height; r++) {
    for (let c = 0; c < width; c++) {
      const conn = getCurrentConnections(grid[r][c])
      
      if (conn.top && (r === 0 || !getCurrentConnections(grid[r - 1][c]).bottom)) conflicts.add(`${r},${c}-top`)
      if (conn.right && (c === width - 1 || !getCurrentConnections(grid[r][c + 1]).left)) conflicts.add(`${r},${c}-right`)
      if (conn.bottom && (r === height - 1 || !getCurrentConnections(grid[r + 1][c]).top)) conflicts.add(`${r},${c}-bottom`)
      if (conn.left && (c === 0 || !getCurrentConnections(grid[r][c - 1]).right)) conflicts.add(`${r},${c}-left`)
    }
  }
  
  return conflicts
}
