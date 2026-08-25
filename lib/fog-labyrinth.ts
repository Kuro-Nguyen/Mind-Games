// ── Fog Labyrinth Engine ────────────────────────────────────────────────────────
//
// Rules:
//   - Grid of walls and paths.
//   - Player navigates through the maze.
//   - Visibility is limited to a 3x3 area around the player (handled in UI).
//   - Hard: Doors block the path, requiring Keys to open.
//   - Extreme: Wormholes teleport the player.

export type FogCellType = 'path' | 'wall' | 'start' | 'exit' | 'door' | 'key' | 'wormhole'

export interface FogCell {
  r: number
  c: number
  type: FogCellType
  wormholeId?: number
}

export interface FogState {
  grid: FogCell[][]
  rows: number
  cols: number
  player: { r: number, c: number }
  exit: { r: number, c: number }
  inventory: { keys: number }
  gameType: 'fog-labyrinth'
}

const DIFFICULTIES = {
  easy:    { rows: 15, cols: 15, hasDoors: false, wormholePairs: 0 },
  medium:  { rows: 21, cols: 21, hasDoors: false, wormholePairs: 0 },
  hard:    { rows: 31, cols: 31, hasDoors: true,  wormholePairs: 0 },
  extreme: { rows: 35, cols: 35, hasDoors: true,  wormholePairs: 2 },
}

function shuffle<T>(array: T[]): T[] {
  const result = [...array]
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]]
  }
  return result
}

export function generateFogLabyrinth(difficulty: string): FogState {
  const diffKey = (difficulty || 'medium').toLowerCase() as keyof typeof DIFFICULTIES
  const config = DIFFICULTIES[diffKey] || DIFFICULTIES.medium
  const { rows, cols, hasDoors, wormholePairs } = config

  // Initialize grid with walls
  const grid: FogCell[][] = Array.from({ length: rows }, (_, r) =>
    Array.from({ length: cols }, (_, c) => ({
      r,
      c,
      type: 'wall'
    }))
  )

  const isValid = (r: number, c: number) => r >= 0 && r < rows && c >= 0 && c < cols;

  // Randomized DFS for maze generation
  const startR = 1, startC = 1
  grid[startR][startC].type = 'path'
  
  const stack = [{ r: startR, c: startC }]
  const distances: Record<string, number> = { '1,1': 0 }
  const parentMap: Record<string, { r: number, c: number }> = {}

  let maxDist = 0
  let exitCell = { r: startR, c: startC }

  while (stack.length > 0) {
    const { r, c } = stack[stack.length - 1]
    const currentDist = distances[`${r},${c}`]

    // Track furthest point for exit
    if (currentDist > maxDist) {
      maxDist = currentDist
      exitCell = { r, c }
    }

    const DIRS = [[-2, 0], [2, 0], [0, -2], [0, 2]]
    const unvisited = shuffle(DIRS).filter(([dr, dc]) => {
      const nr = Math.floor(r + dr), nc = Math.floor(c + dc)
      return isValid(nr, nc) && nr > 0 && nr < rows - 1 && nc > 0 && nc < cols - 1 && grid[nr][nc].type === 'wall'
    })

    if (unvisited.length > 0) {
      const [dr, dc] = unvisited[0]
      const nr = Math.floor(r + dr), nc = Math.floor(c + dc)
      const midR = Math.floor(r + dr / 2), midC = Math.floor(c + dc / 2)
      
      if (isValid(midR, midC)) grid[midR][midC].type = 'path'
      if (isValid(nr, nc)) grid[nr][nc].type = 'path'
      
      distances[`${nr},${nc}`] = currentDist + 1
      parentMap[`${nr},${nc}`] = { r, c }
      stack.push({ r: nr, c: nc })
    } else {
      stack.pop()
    }
  }

  // Define start and exit
  grid[startR][startC].type = 'start'
  grid[exitCell.r][exitCell.c].type = 'exit'

  // Extract the main path from exit back to start
  const mainPath = []
  let curr = exitCell
  while (!(curr.r === startR && curr.c === startC)) {
    mainPath.push(curr)
    curr = parentMap[`${curr.r},${curr.c}`]
  }
  mainPath.push({ r: startR, c: startC })
  mainPath.reverse() // start to exit

  // Place Doors and Keys (Hard/Extreme)
  if (hasDoors && mainPath.length > 10) {
    // Pick a choke point on the main path for the door (approx middle)
    const doorIndex = Math.floor(mainPath.length / 2)
    const doorPos = mainPath[doorIndex]
    grid[doorPos.r][doorPos.c].type = 'door'

    // Find a dead end that diverges BEFORE the door
    // To do this safely, we gather all paths reachable from start without passing the door
    const reachableBeforeDoor: {r: number, c: number}[] = []
    const q = [{ r: startR, c: startC }]
    const visited = new Set<string>()
    visited.add(`${startR},${startC}`)

    while (q.length > 0) {
      const { r, c } = q.shift()!
      reachableBeforeDoor.push({ r, c })

      const adj = [[-1, 0], [1, 0], [0, -1], [0, 1]]
      for (const [dr, dc] of adj) {
        const nr = r + dr, nc = c + dc
        const key = `${nr},${nc}`
        if (isValid(nr, nc)) {
          if (!visited.has(key)) {
            const type = grid[nr][nc].type
            // Only traverse paths/start/exit, DO NOT cross the door
            if ((type === 'path' || type === 'start') && !(nr === doorPos.r && nc === doorPos.c)) {
              visited.add(key)
              q.push({ r: nr, c: nc })
            }
          }
        }
      }
    }

    // Filter reachable to find a good dead end for the key
    // A dead end has exactly 1 path neighbor
    const deadEnds = reachableBeforeDoor.filter(pos => {
      if (pos.r === startR && pos.c === startC) return false
      
      const adj = [[-1, 0], [1, 0], [0, -1], [0, 1]]
      let pathNeighbors = 0
      for (const [dr, dc] of adj) {
        const nr = pos.r + dr, nc = pos.c + dc
        if (isValid(nr, nc)) {
          const type = grid[nr][nc].type
          if (type && type !== 'wall') pathNeighbors++
        }
      }
      return pathNeighbors === 1
    })

    if (deadEnds.length > 0) {
      const keyPos = shuffle(deadEnds)[0]
      if (isValid(keyPos.r, keyPos.c)) {
        grid[keyPos.r][keyPos.c].type = 'key'
      }
    } else if (reachableBeforeDoor.length > 0) {
      // Fallback if no dead ends before door (rare but possible in sparse mazes)
      const keyPos = reachableBeforeDoor[Math.floor(Math.random() * reachableBeforeDoor.length)]
      if (isValid(keyPos.r, keyPos.c) && !(keyPos.r === startR && keyPos.c === startC)) {
        grid[keyPos.r][keyPos.c].type = 'key'
      } else if (isValid(doorPos.r, doorPos.c)) {
        // Absolute fallback, remove door
        grid[doorPos.r][doorPos.c].type = 'path'
      }
    } else if (isValid(doorPos.r, doorPos.c)) {
        // Failsafe: if somehow nothing reachable, remove the door to keep it solvable
        grid[doorPos.r][doorPos.c].type = 'path'
    }
  }

  // Place Wormholes (Extreme)
  if (wormholePairs > 0) {
    const allPaths = []
    for (let r = 1; r < rows - 1; r++) {
      for (let c = 1; c < cols - 1; c++) {
        if (grid[r][c].type === 'path') {
          // Avoid placing wormholes right next to start/exit/door/key
          allPaths.push({ r, c })
        }
      }
    }

    const shuffledPaths = shuffle(allPaths)
    let colorId = 1
    for (let i = 0; i < wormholePairs * 2; i += 2) {
      if (i + 1 < shuffledPaths.length) {
        const w1 = shuffledPaths[i]
        const w2 = shuffledPaths[i + 1]
        if (isValid(w1.r, w1.c) && isValid(w2.r, w2.c)) {
          grid[w1.r][w1.c].type = 'wormhole'
          grid[w1.r][w1.c].wormholeId = colorId
          grid[w2.r][w2.c].type = 'wormhole'
          grid[w2.r][w2.c].wormholeId = colorId
          colorId++
        }
      }
    }
  }

  return {
    grid,
    rows,
    cols,
    player: { r: startR, c: startC },
    exit: { r: exitCell.r, c: exitCell.c },
    inventory: { keys: 0 },
    gameType: 'fog-labyrinth',
  }
}

export function movePlayer(state: FogState, direction: 'up' | 'down' | 'left' | 'right'): FogState {
  const { grid, player, inventory } = state
  let { r, c } = player
  
  if (direction === 'up') r -= 1
  if (direction === 'down') r += 1
  if (direction === 'left') c -= 1
  if (direction === 'right') c += 1

  // Boundaries
  if (r < 0 || r >= state.rows || c < 0 || c >= state.cols) return state

  const targetCell = grid[r][c]

  // Wall collision
  if (targetCell.type === 'wall') return state

  // Door logic
  if (targetCell.type === 'door') {
    if ((inventory?.keys || 0) > 0) {
      // Consume key, open door
      const newGrid = grid.map(row => [...row])
      newGrid[r][c] = { ...targetCell, type: 'path' }
      return {
        ...state,
        grid: newGrid,
        player: { r, c },
        inventory: { ...inventory, keys: (inventory?.keys || 0) - 1 }
      }
    } else {
      // Blocked
      return state
    }
  }

  // Key pickup
  if (targetCell.type === 'key') {
    const newGrid = grid.map(row => [...row])
    newGrid[r][c] = { ...targetCell, type: 'path' }
    return {
      ...state,
      grid: newGrid,
      player: { r, c },
      inventory: { ...inventory, keys: (inventory?.keys || 0) + 1 }
    }
  }

  // Wormhole logic
  if (targetCell.type === 'wormhole') {
    // Find paired wormhole
    let targetR = r, targetC = c
    for (let ir = 0; ir < state.rows; ir++) {
      for (let ic = 0; ic < state.cols; ic++) {
        const cell = grid[ir][ic]
        if (cell.type === 'wormhole' && cell.wormholeId === targetCell.wormholeId && (ir !== r || ic !== c)) {
          targetR = ir
          targetC = ic
        }
      }
    }
    return {
      ...state,
      player: { r: targetR, c: targetC }
    }
  }

  // Normal move
  return {
    ...state,
    player: { r, c }
  }
}

export function checkFogLabyrinthWin(state: FogState): boolean {
  return state.player.r === state.exit.r && state.player.c === state.exit.c
}
