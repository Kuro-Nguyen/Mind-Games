// ── Bridges (Hashiwokakero) Engine ──────────────────────────────────────────

export interface BridgesIsland {
  row: number
  col: number
  value: number | '?' // required total bridge count or obscured
}

export interface BridgeConnection {
  fromIdx: number // index into islands[]
  toIdx: number
  count: 0 | 1 | 2
}

export interface BridgesState {
  islands: BridgesIsland[]
  connections: BridgeConnection[]
  gridWidth: number
  gridHeight: number
  gameType: 'bridges'
}

export const DIFFICULTIES = {
  easy:    { width: 7,  height: 7,  islandCount: 8  },
  medium:  { width: 10, height: 10, islandCount: 14 },
  hard:    { width: 13, height: 13, islandCount: 24 },
  extreme: { width: 15, height: 15, islandCount: 34 },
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

/** Check if two bridge connections cross or overlap */
export function doBridgesIntersect(
  a: { r1: number; c1: number; r2: number; c2: number },
  b: { r1: number; c1: number; r2: number; c2: number },
): boolean {
  const aHoriz = a.r1 === a.r2
  const bHoriz = b.r1 === b.r2

  if (aHoriz && bHoriz) {
    if (a.r1 !== b.r1) return false
    const aMin = Math.min(a.c1, a.c2)
    const aMax = Math.max(a.c1, a.c2)
    const bMin = Math.min(b.c1, b.c2)
    const bMax = Math.max(b.c1, b.c2)
    return aMin < bMax && aMax > bMin
  } else if (!aHoriz && !bHoriz) {
    if (a.c1 !== b.c1) return false
    const aMin = Math.min(a.r1, a.r2)
    const aMax = Math.max(a.r1, a.r2)
    const bMin = Math.min(b.r1, b.r2)
    const bMax = Math.max(b.r1, b.r2)
    return aMin < bMax && aMax > bMin
  } else {
    const h = aHoriz ? a : b
    const v = aHoriz ? b : a
    
    const hRow = h.r1
    const hMinC = Math.min(h.c1, h.c2)
    const hMaxC = Math.max(h.c1, h.c2)
    const vCol = v.c1
    const vMinR = Math.min(v.r1, v.r2)
    const vMaxR = Math.max(v.r1, v.r2)

    const touchesSharedEndpoint = 
      (vCol === hMinC || vCol === hMaxC) && 
      (hRow === vMinR || hRow === vMaxR)
      
    if (touchesSharedEndpoint) return false

    return vCol >= hMinC && vCol <= hMaxC && hRow >= vMinR && hRow <= vMaxR
  }
}

/** Find all islands directly visible (same row/col, no island in between) */
function getImmediateNeighbors(island: BridgesIsland, islands: BridgesIsland[]): BridgesIsland[] {
  const neighbors: BridgesIsland[] = []
  const DIRS = [
    { dr: -1, dc: 0 },
    { dr: 1, dc: 0 },
    { dr: 0, dc: -1 },
    { dr: 0, dc: 1 },
  ]
  for (const dir of DIRS) {
    let closestDist = Infinity
    let closestIsland: BridgesIsland | null = null
    for (const other of islands) {
      if (other === island) continue
      if (dir.dc !== 0) {
        if (other.row !== island.row) continue
        const dist = (other.col - island.col) * dir.dc
        if (dist > 0 && dist < closestDist) {
          closestDist = dist
          closestIsland = other
        }
      } else {
        if (other.col !== island.col) continue
        const dist = (other.row - island.row) * dir.dr
        if (dist > 0 && dist < closestDist) {
          closestDist = dist
          closestIsland = other
        }
      }
    }
    if (closestIsland) {
      neighbors.push(closestIsland)
    }
  }
  return neighbors
}

// ── Generation ──────────────────────────────────────────────────────────────

export function generateBridges(difficulty: string, isSpooky?: boolean): BridgesState {
  const diffLower = difficulty.toLowerCase() as keyof typeof DIFFICULTIES
  const config = DIFFICULTIES[diffLower] || DIFFICULTIES.medium
  const { width, height, islandCount } = config

  let bestResult: BridgesState | null = null

  for (let attempt = 0; attempt < 50; attempt++) {
    const result = tryGenerate(width, height, islandCount)
    if (result) {
      bestResult = result
      break
    }
  }

  if (!bestResult) {
    // Fallback: generate a simpler puzzle
    bestResult = generateFallback(width, height)
  }

  if (isSpooky) {
    const numToObscure = Math.max(1, Math.floor(bestResult.islands.length * (Math.random() * 0.05 + 0.15)))
    const indices = shuffle(Array.from({length: bestResult.islands.length}, (_, i) => i)).slice(0, numToObscure)
    for (const idx of indices) {
      bestResult.islands[idx].value = '?'
    }
  }

  return bestResult
}

function tryGenerate(
  width: number,
  height: number,
  targetIslands: number,
): BridgesState | null {
  const islands: BridgesIsland[] = []
  const connectionsMap: Map<string, number> = new Map()
  const grid: (number | null)[][] = Array.from({ length: height }, () => Array(width).fill(null))

  const bridgeKey = (a: number, b: number) => `${Math.min(a, b)}-${Math.max(a, b)}`

  // 1. Initialize
  const startR = Math.floor(Math.random() * height)
  const startC = Math.floor(Math.random() * width)
  islands.push({ row: startR, col: startC, value: 0 })
  grid[startR][startC] = 0

  const activeIslands: number[] = [0]
  const DIRS = [
    { dr: -1, dc: 0 },
    { dr: 1, dc: 0 },
    { dr: 0, dc: -1 },
    { dr: 0, dc: 1 },
  ]

  // Steps 2-6: Branching (Random Walk)
  let attempts = 0
  const maxAttempts = targetIslands * 50

  while (islands.length < targetIslands && attempts < maxAttempts) {
    attempts++
    if (activeIslands.length === 0) break

    // Pick random active island
    const activeIdx = Math.floor(Math.random() * activeIslands.length)
    const currentIslandIdx = activeIslands[activeIdx]
    const current = islands[currentIslandIdx]

    // Pick random direction
    const dir = DIRS[Math.floor(Math.random() * DIRS.length)]

    // Determine random distance (min 2, max to edge)
    let maxDist = 0
    if (dir.dr === 1) maxDist = height - 1 - current.row
    else if (dir.dr === -1) maxDist = current.row
    else if (dir.dc === 1) maxDist = width - 1 - current.col
    else if (dir.dc === -1) maxDist = current.col

    if (maxDist < 2) continue

    // Pick random distance in [2, maxDist]
    const dist = Math.floor(Math.random() * (maxDist - 1)) + 2
    const newRow = current.row + dir.dr * dist
    const newCol = current.col + dir.dc * dist

    // Validate Placement
    let pathClear = true
    for (let d = 1; d <= dist; d++) {
      const r = current.row + dir.dr * d
      const c = current.col + dir.dc * d
      if (grid[r][c] !== null) {
        pathClear = false
        break
      }
    }
    
    if (!pathClear) continue

    // Check for crossing bridges
    const newBridge = {
      r1: current.row,
      c1: current.col,
      r2: newRow,
      c2: newCol,
    }

    let crosses = false
    for (const [key] of connectionsMap) {
      const [aStr, bStr] = key.split('-')
      const a = parseInt(aStr)
      const b = parseInt(bStr)
      const existing = {
        r1: islands[a].row,
        c1: islands[a].col,
        r2: islands[b].row,
        c2: islands[b].col,
      }
      if (doBridgesIntersect(newBridge, existing)) {
        crosses = true
        break
      }
    }

    if (crosses) continue

    // Place & Connect
    const newIslandIdx = islands.length
    islands.push({ row: newRow, col: newCol, value: 0 })
    grid[newRow][newCol] = newIslandIdx
    activeIslands.push(newIslandIdx)

    const bridgeCount = Math.random() < 0.5 ? 1 : 2
    connectionsMap.set(bridgeKey(currentIslandIdx, newIslandIdx), bridgeCount)
  }

  if (islands.length < targetIslands) return null

  // 7. Cross-Connect (Optional)
  for (let i = 0; i < islands.length; i++) {
    for (let j = i + 1; j < islands.length; j++) {
      const ia = islands[i]
      const ib = islands[j]
      const key = bridgeKey(i, j)

      if (connectionsMap.has(key)) continue
      if (ia.row !== ib.row && ia.col !== ib.col) continue

      let pathClear = true
      if (ia.row === ib.row) {
        const minC = Math.min(ia.col, ib.col)
        const maxC = Math.max(ia.col, ib.col)
        if (maxC - minC < 2) continue
        for (let c = minC + 1; c < maxC; c++) {
          if (grid[ia.row][c] !== null) {
            pathClear = false
            break
          }
        }
      } else {
        const minR = Math.min(ia.row, ib.row)
        const maxR = Math.max(ia.row, ib.row)
        if (maxR - minR < 2) continue
        for (let r = minR + 1; r < maxR; r++) {
          if (grid[r][ia.col] !== null) {
            pathClear = false
            break
          }
        }
      }

      if (!pathClear) continue

      const newBridge = {
        r1: ia.row,
        c1: ia.col,
        r2: ib.row,
        c2: ib.col,
      }

      let crosses = false
      for (const [ekey] of connectionsMap) {
        const [aStr, bStr] = ekey.split('-')
        const a = parseInt(aStr)
        const b = parseInt(bStr)
        const existing = {
          r1: islands[a].row,
          c1: islands[a].col,
          r2: islands[b].row,
          c2: islands[b].col,
        }
        if (doBridgesIntersect(newBridge, existing)) {
          crosses = true
          break
        }
      }

      if (!crosses && Math.random() < 0.3) {
        connectionsMap.set(key, Math.random() < 0.5 ? 1 : 2)
      }
    }
  }

  // 8. Calculate Clues
  const islandValues = Array(islands.length).fill(0)
  for (const [key, count] of connectionsMap) {
    const [aStr, bStr] = key.split('-')
    islandValues[parseInt(aStr)] += count
    islandValues[parseInt(bStr)] += count
  }
  for (let i = 0; i < islands.length; i++) {
    islands[i].value = islandValues[i]
  }

  // 9. Finalize
  const connections: BridgeConnection[] = []
  for (const [key] of connectionsMap) {
    const [aStr, bStr] = key.split('-')
    connections.push({
      fromIdx: parseInt(aStr),
      toIdx: parseInt(bStr),
      count: 0, // Player starts with empty bridges
    })
  }

  // 10. Sanity Check Pass & Enforcement
  for (const island of islands) {
    let maxPossibleBridges = 0
    const immediateNeighbors = getImmediateNeighbors(island, islands)
    
    for (const neighbor of immediateNeighbors) {
      // Check if connection is valid (doesn't intersect existing bridges)
      const potentialBridge = {
        r1: island.row,
        c1: island.col,
        r2: neighbor.row,
        c2: neighbor.col
      }
      let valid = true
      for (const [key] of connectionsMap) {
        const [aStr, bStr] = key.split('-')
        const a = islands[parseInt(aStr)]
        const b = islands[parseInt(bStr)]
        
        // If it's the exact same connection, it's valid
        if ((a === island && b === neighbor) || (a === neighbor && b === island)) {
          continue
        }
        
        const existingBridge = {
          r1: a.row,
          c1: a.col,
          r2: b.row,
          c2: b.col
        }
        
        if (doBridgesIntersect(potentialBridge, existingBridge)) {
          valid = false
          break
        }
      }
      
      if (valid) {
        maxPossibleBridges += 2 // A valid neighbor can accept at most 2 bridges
      }
    }
    
    // Validate physical constraints explicitly
    if (typeof island.value === 'number' && (island.value > maxPossibleBridges || island.value > 8)) {
      return null // Validation failed, retry generation
    }
  }

  return {
    islands,
    connections,
    gridWidth: width,
    gridHeight: height,
    gameType: 'bridges',
  }
}

function generateFallback(width: number, height: number): BridgesState {
  // Generate a simple linear valid orthogonal chain of islands
  const islands: BridgesIsland[] = []
  const connections: BridgeConnection[] = []

  let r = 1;
  let c = 1;
  islands.push({ row: r, col: c, value: 0 });
  
  let i = 1;
  while (r < height - 2) {
    // move right
    c = width - 2;
    islands.push({ row: r, col: c, value: 0 });
    connections.push({ fromIdx: i - 1, toIdx: i, count: 0 });
    let count = Math.random() < 0.5 ? 1 : 2;
    islands[i - 1].value += count;
    islands[i].value += count;
    i++;
    
    // move down
    r += 2;
    if (r >= height - 1) break;
    islands.push({ row: r, col: c, value: 0 });
    connections.push({ fromIdx: i - 1, toIdx: i, count: 0 });
    count = Math.random() < 0.5 ? 1 : 2;
    islands[i - 1].value += count;
    islands[i].value += count;
    i++;
    
    // move left
    c = 1;
    islands.push({ row: r, col: c, value: 0 });
    connections.push({ fromIdx: i - 1, toIdx: i, count: 0 });
    count = Math.random() < 0.5 ? 1 : 2;
    islands[i - 1].value += count;
    islands[i].value += count;
    i++;
    
    // move down
    r += 2;
    if (r >= height - 1) break;
    islands.push({ row: r, col: c, value: 0 });
    connections.push({ fromIdx: i - 1, toIdx: i, count: 0 });
    count = Math.random() < 0.5 ? 1 : 2;
    islands[i - 1].value += count;
    islands[i].value += count;
    i++;
  }

  return { islands, connections, gridWidth: width, gridHeight: height, gameType: 'bridges' }
}

// ── Validation ──────────────────────────────────────────────────────────────

export function checkBridgesWin(state: BridgesState): boolean {
  const { islands, connections } = state

  // 1. Check all connections have count > 0
  const activeConnections = connections.filter((c) => c.count > 0)
  if (activeConnections.length === 0) return false

  // 2. Check each island's degree matches its value
  const degree = Array(islands.length).fill(0)
  for (const conn of activeConnections) {
    degree[conn.fromIdx] += conn.count
    degree[conn.toIdx] += conn.count
  }

  for (let i = 0; i < islands.length; i++) {
    if (islands[i].value !== '?' && degree[i] !== islands[i].value) return false
  }

  // 3. Check no bridges cross
  for (let i = 0; i < activeConnections.length; i++) {
    for (let j = i + 1; j < activeConnections.length; j++) {
      const a = activeConnections[i]
      const b = activeConnections[j]
      if (
        doBridgesIntersect(
          {
            r1: islands[a.fromIdx].row,
            c1: islands[a.fromIdx].col,
            r2: islands[a.toIdx].row,
            c2: islands[a.toIdx].col,
          },
          {
            r1: islands[b.fromIdx].row,
            c1: islands[b.fromIdx].col,
            r2: islands[b.toIdx].row,
            c2: islands[b.toIdx].col,
          },
        )
      ) {
        return false
      }
    }
  }

  // 4. BFS connectivity check — all islands must be reachable
  const adjList: Set<number>[] = islands.map(() => new Set<number>())
  for (const conn of activeConnections) {
    adjList[conn.fromIdx].add(conn.toIdx)
    adjList[conn.toIdx].add(conn.fromIdx)
  }

  const visited = new Set<number>()
  const queue = [0]
  visited.add(0)

  while (queue.length > 0) {
    const current = queue.shift()!
    for (const neighbor of adjList[current]) {
      if (!visited.has(neighbor)) {
        visited.add(neighbor)
        queue.push(neighbor)
      }
    }
  }

  return visited.size === islands.length
}

/** Get islands whose current bridge count doesn't match their value */
export function getBridgesConflicts(state: BridgesState): Set<number> {
  const conflicts = new Set<number>()
  const degree = Array(state.islands.length).fill(0)

  for (const conn of state.connections) {
    if (conn.count > 0) {
      degree[conn.fromIdx] += conn.count
      degree[conn.toIdx] += conn.count
    }
  }

  for (let i = 0; i < state.islands.length; i++) {
    if (state.islands[i].value !== '?' && degree[i] > (state.islands[i].value as number)) {
      conflicts.add(i)
    }
  }

  return conflicts
}

/** Find a connection between two islands, or return -1 */
export function findConnection(state: BridgesState, a: number, b: number): number {
  return state.connections.findIndex(
    (c) => (c.fromIdx === a && c.toIdx === b) || (c.fromIdx === b && c.toIdx === a),
  )
}

/** Check if two islands are direct neighbors (line-of-sight, no island between) */
export function areDirectNeighbors(state: BridgesState, a: number, b: number): boolean {
  const ia = state.islands[a]
  const ib = state.islands[b]

  if (ia.row !== ib.row && ia.col !== ib.col) return false

  if (ia.row === ib.row) {
    const minC = Math.min(ia.col, ib.col)
    const maxC = Math.max(ia.col, ib.col)
    for (let i = 0; i < state.islands.length; i++) {
      if (i === a || i === b) continue
      const other = state.islands[i]
      if (other.row === ia.row && other.col > minC && other.col < maxC) return false
    }
  } else {
    const minR = Math.min(ia.row, ib.row)
    const maxR = Math.max(ia.row, ib.row)
    for (let i = 0; i < state.islands.length; i++) {
      if (i === a || i === b) continue
      const other = state.islands[i]
      if (other.col === ia.col && other.row > minR && other.row < maxR) return false
    }
  }

  return true
}
