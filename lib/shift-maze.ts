// ── Shift Maze Engine ────────────────────────────────────────────────────────
//
// Rules:
//   - Grid containing pipe segments.
//   - Specific Start and End cells.
//   - Instead of rotating cells, players shift entire rows/cols with wrap-around.
//   - WIN: A continuous, validly connected path from Start to End.

export interface ShiftMazeCell {
  id: string
  top: boolean
  right: boolean
  bottom: boolean
  left: boolean
  isStart?: boolean
  isEnd?: boolean
}

export interface ShiftMazeState {
  grid: ShiftMazeCell[][]
  rows: number
  cols: number
  gameType: 'shift-maze'
}

// ── Difficulty Config ────────────────────────────────────────────────────────

const DIFFICULTIES = {
  easy:    { rows: 4, cols: 4, shuffleCount: 10,  fakePathProb: 0.15, numEnds: 1 },
  medium:  { rows: 5, cols: 5, shuffleCount: 20,  fakePathProb: 0.25, numEnds: 1 },
  hard:    { rows: 6, cols: 6, shuffleCount: 40,  fakePathProb: 0.35, numEnds: 2 },
  extreme: { rows: 8, cols: 8, shuffleCount: 100, fakePathProb: 0.45, numEnds: 3 },
}

// ── Shifting Logic ───────────────────────────────────────────────────────────

export function shiftGrid(
  state: ShiftMazeState,
  type: 'row' | 'col',
  index: number,
  direction: 1 | -1
): ShiftMazeState {
  const { grid, rows, cols } = state
  const newGrid = grid.map(r => [...r])

  if (type === 'row') {
    const movableIndices: number[] = []
    const movableCells: ShiftMazeCell[] = []
    for (let c = 0; c < cols; c++) {
      if (!newGrid[index][c].isStart && !newGrid[index][c].isEnd) {
        movableIndices.push(c)
        movableCells.push(newGrid[index][c])
      }
    }
    if (movableCells.length > 0) {
      if (direction === 1) {
        movableCells.unshift(movableCells.pop()!)
      } else {
        movableCells.push(movableCells.shift()!)
      }
      for (let i = 0; i < movableIndices.length; i++) {
        newGrid[index][movableIndices[i]] = movableCells[i]
      }
    }
  } else {
    const movableIndices: number[] = []
    const movableCells: ShiftMazeCell[] = []
    for (let r = 0; r < rows; r++) {
      if (!newGrid[r][index].isStart && !newGrid[r][index].isEnd) {
        movableIndices.push(r)
        movableCells.push(newGrid[r][index])
      }
    }
    if (movableCells.length > 0) {
      if (direction === 1) {
        movableCells.unshift(movableCells.pop()!)
      } else {
        movableCells.push(movableCells.shift()!)
      }
      for (let i = 0; i < movableIndices.length; i++) {
        newGrid[movableIndices[i]][index] = movableCells[i]
      }
    }
  }

  return { ...state, grid: newGrid }
}

// ── Win Checking (Pathfinding) ───────────────────────────────────────────────

export function checkShiftMazeWin(state: ShiftMazeState): boolean {
  const { grid, rows, cols } = state
  let startR = -1, startC = -1
  let totalEnds = 0

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (grid[r][c].isStart) {
        startR = r
        startC = c
      }
      if (grid[r][c].isEnd) {
        totalEnds++
      }
    }
  }
  if (startR === -1 || totalEnds === 0) return false

  // BFS from Start to End
  const visited = new Set<string>()
  const queue: [number, number][] = [[startR, startC]]
  visited.add(`${startR},${startC}`)
  let endsFound = 0

  while (queue.length > 0) {
    const [r, c] = queue.shift()!
    const cell = grid[r][c]

    if (cell.isEnd) endsFound++

    // Check adjacent connections (no toroidal wrap for the path itself,
    // standard pipe rules apply: must connect cleanly across boundary)
    
    // Check Top
    if (cell.top && r > 0) {
      const nr = r - 1, nc = c
      if (grid[nr][nc].bottom && !visited.has(`${nr},${nc}`)) {
        visited.add(`${nr},${nc}`)
        queue.push([nr, nc])
      }
    }
    // Check Right
    if (cell.right && c < cols - 1) {
      const nr = r, nc = c + 1
      if (grid[nr][nc].left && !visited.has(`${nr},${nc}`)) {
        visited.add(`${nr},${nc}`)
        queue.push([nr, nc])
      }
    }
    // Check Bottom
    if (cell.bottom && r < rows - 1) {
      const nr = r + 1, nc = c
      if (grid[nr][nc].top && !visited.has(`${nr},${nc}`)) {
        visited.add(`${nr},${nc}`)
        queue.push([nr, nc])
      }
    }
    // Check Left
    if (cell.left && c > 0) {
      const nr = r, nc = c - 1
      if (grid[nr][nc].right && !visited.has(`${nr},${nc}`)) {
        visited.add(`${nr},${nc}`)
        queue.push([nr, nc])
      }
    }
  }

  return endsFound === totalEnds
}

// ── Generation ───────────────────────────────────────────────────────────────

function randomInt(max: number) {
  return Math.floor(Math.random() * max)
}

export function generateShiftMaze(
  difficulty: string,
  onShift?: (axis: 'row' | 'col', index: number, direction: 1 | -1) => void,
): ShiftMazeState {
  const diffKey = difficulty.toLowerCase() as keyof typeof DIFFICULTIES
  const config = DIFFICULTIES[diffKey] ?? DIFFICULTIES.medium
  const { rows, cols, shuffleCount, fakePathProb } = config

  let grid: ShiftMazeCell[][] = Array.from({ length: rows }, (_, r) =>
    Array.from({ length: cols }, (_, c) => ({
      id: `cell-${r}-${c}`,
      top: false,
      right: false,
      bottom: false,
      left: false,
    }))
  )

  // 1. Generate a continuous path from Start to End
  // Random start point on left edge, end point on right edge
  const startR = randomInt(rows)
  const startC = 0
  const endR = randomInt(rows)
  const endC = cols - 1

  grid[startR][startC].isStart = true
  grid[endR][endC].isEnd = true

  // Randomized DFS for main path
  const visited = Array.from({ length: rows }, () => Array(cols).fill(false))
  const pathStack: {r: number, c: number}[] = []
  
  visited[startR][startC] = true
  pathStack.push({ r: startR, c: startC })

  let foundEnd = false

  while (pathStack.length > 0 && !foundEnd) {
    const { r, c } = pathStack[pathStack.length - 1]

    if (r === endR && c === endC) {
      foundEnd = true
      break
    }

    const DIRS = [
      { dr: -1, dc: 0, dir: 'top', opp: 'bottom' },
      { dr: 0, dc: 1, dir: 'right', opp: 'left' },
      { dr: 1, dc: 0, dir: 'bottom', opp: 'top' },
      { dr: 0, dc: -1, dir: 'left', opp: 'right' }
    ]

    const unvisitedNeighbors = DIRS.filter(d => {
      const nr = r + d.dr
      const nc = c + d.dc
      return nr >= 0 && nr < rows && nc >= 0 && nc < cols && !visited[nr][nc]
    })

    if (unvisitedNeighbors.length > 0) {
      // Prioritize moving right towards the end
      unvisitedNeighbors.sort((a, b) => {
        const weightA = a.dir === 'right' ? 2 : 1
        const weightB = b.dir === 'right' ? 2 : 1
        return (Math.random() * weightB) - (Math.random() * weightA)
      })

      const next = unvisitedNeighbors[0]
      const nr = r + next.dr
      const nc = c + next.dc

      // Carve path
      if (next.dir === 'top') { grid[r][c].top = true; grid[nr][nc].bottom = true; }
      else if (next.dir === 'right') { grid[r][c].right = true; grid[nr][nc].left = true; }
      else if (next.dir === 'bottom') { grid[r][c].bottom = true; grid[nr][nc].top = true; }
      else if (next.dir === 'left') { grid[r][c].left = true; grid[nr][nc].right = true; }

      visited[nr][nc] = true
      pathStack.push({ r: nr, c: nc })
    } else {
      pathStack.pop()
    }
  }

  if (config.numEnds > 1) {
    const candidateCells = pathStack.filter(pos => !grid[pos.r][pos.c].isStart && !grid[pos.r][pos.c].isEnd)
    for (let i = candidateCells.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [candidateCells[i], candidateCells[j]] = [candidateCells[j], candidateCells[i]]
    }
    const numAdditionalEnds = Math.min(config.numEnds - 1, candidateCells.length)
    for (let i = 0; i < numAdditionalEnds; i++) {
      const pos = candidateCells[i]
      grid[pos.r][pos.c].isEnd = true
    }
  }

  const countConnections = (cell: ShiftMazeCell) =>
    [cell.top, cell.right, cell.bottom, cell.left].filter(Boolean).length

  // 2. Add fake paths / red herrings
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (grid[r][c].isStart || grid[r][c].isEnd) continue

      // Randomly connect adjacent cells that aren't already connected
      if (r > 0 && Math.random() < fakePathProb) {
        if (!grid[r - 1][c].isStart && !grid[r - 1][c].isEnd) {
          if (countConnections(grid[r][c]) < 2 && countConnections(grid[r - 1][c]) < 2) {
            grid[r][c].top = true
            grid[r - 1][c].bottom = true
          }
        }
      }
      if (c < cols - 1 && Math.random() < fakePathProb) {
        if (!grid[r][c + 1].isStart && !grid[r][c + 1].isEnd) {
          if (countConnections(grid[r][c]) < 2 && countConnections(grid[r][c + 1]) < 2) {
            grid[r][c].right = true
            grid[r][c + 1].left = true
          }
        }
      }
      if (r < rows - 1 && Math.random() < fakePathProb) {
        if (!grid[r + 1][c].isStart && !grid[r + 1][c].isEnd) {
          if (countConnections(grid[r][c]) < 2 && countConnections(grid[r + 1][c]) < 2) {
            grid[r][c].bottom = true
            grid[r + 1][c].top = true
          }
        }
      }
      if (c > 0 && Math.random() < fakePathProb) {
        if (!grid[r][c - 1].isStart && !grid[r][c - 1].isEnd) {
          if (countConnections(grid[r][c]) < 2 && countConnections(grid[r][c - 1]) < 2) {
            grid[r][c].left = true
            grid[r][c - 1].right = true
          }
        }
      }
    }
  }

  // 3. Scramble the grid
  let state: ShiftMazeState = { grid, rows, cols, gameType: 'shift-maze' }

  for (let i = 0; i < shuffleCount; i++) {
    const isRow = Math.random() > 0.5
    const index = randomInt(isRow ? rows : cols)
    const direction = Math.random() > 0.5 ? 1 : -1
    onShift?.(isRow ? 'row' : 'col', index, direction)
    state = shiftGrid(state, isRow ? 'row' : 'col', index, direction)
  }

  return state
}
