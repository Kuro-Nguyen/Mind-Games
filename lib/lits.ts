// ── LITS Engine ─────────────────────────────────────────────────────────────

export type TetrominoShape = 'L' | 'I' | 'T' | 'S'

export interface LITSCell {
  regionId: number
  shaded: boolean
}

export interface LITSState {
  grid: LITSCell[][]
  width: number
  height: number
  regionCount: number
  gameType: 'lits'
}

export const DIFFICULTIES = {
  easy:    { width: 7,  height: 7,  regionCount: 7  },
  medium:  { width: 9,  height: 9,  regionCount: 10 },
  hard:    { width: 11, height: 11, regionCount: 14 },
  extreme: { width: 13, height: 13, regionCount: 18 },
}

// ── Tetromino Definitions (normalized) ──────────────────────────────────────

// Each tetromino shape as a set of relative offsets (normalized so minimum r,c = 0)
// Including all rotations
const TETROMINO_ROTATIONS: Record<TetrominoShape, number[][][]> = {
  L: [
    [[0,0],[1,0],[2,0],[2,1]],
    [[0,0],[0,1],[0,2],[1,0]],
    [[0,0],[0,1],[1,1],[2,1]],
    [[0,2],[1,0],[1,1],[1,2]],
    // mirror
    [[0,0],[0,1],[1,0],[2,0]],
    [[0,0],[1,0],[1,1],[1,2]],
    [[0,1],[1,1],[2,0],[2,1]],
    [[0,0],[0,1],[0,2],[1,2]],
  ],
  I: [
    [[0,0],[1,0],[2,0],[3,0]],
    [[0,0],[0,1],[0,2],[0,3]],
  ],
  T: [
    [[0,0],[0,1],[0,2],[1,1]],
    [[0,0],[1,0],[1,1],[2,0]],
    [[0,1],[1,0],[1,1],[1,2]],
    [[0,1],[1,0],[1,1],[2,1]],
  ],
  S: [
    [[0,0],[0,1],[1,1],[1,2]],
    [[0,1],[1,0],[1,1],[2,0]],
    // mirror (Z shape)
    [[0,1],[0,2],[1,0],[1,1]],
    [[0,0],[1,0],[1,1],[2,1]],
  ],
}

function normalizeShape(cells: [number, number][]): string {
  const minR = Math.min(...cells.map(c => c[0]))
  const minC = Math.min(...cells.map(c => c[1]))
  const normalized = cells.map(c => [c[0] - minR, c[1] - minC] as [number, number])
  normalized.sort((a, b) => a[0] !== b[0] ? a[0] - b[0] : a[1] - b[1])
  return normalized.map(c => `${c[0]},${c[1]}`).join('|')
}

function classifyTetromino(cells: [number, number][]): TetrominoShape | null {
  if (cells.length !== 4) return null
  const normalized = normalizeShape(cells)

  for (const [shape, rotations] of Object.entries(TETROMINO_ROTATIONS) as [TetrominoShape, number[][][]][]) {
    for (const rotation of rotations) {
      const rotNorm = normalizeShape(rotation as [number, number][])
      if (rotNorm === normalized) return shape
    }
  }
  return null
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

const DIRS = [[0, 1], [0, -1], [1, 0], [-1, 0]] as const

// ── Region Generation ───────────────────────────────────────────────────────

function generateRegions(width: number, height: number, targetRegions: number): number[][] {
  const grid: number[][] = Array.from({ length: height }, () => Array(width).fill(-1))
  let regionId = 0

  // Use BFS growth to create regions
  const totalCells = width * height
  const minRegionSize = 4 // Must be at least 4 to fit a tetromino
  const targetSize = Math.max(minRegionSize, Math.floor(totalCells / targetRegions))

  // Seed positions
  const allCells: [number, number][] = []
  for (let r = 0; r < height; r++) {
    for (let c = 0; c < width; c++) {
      allCells.push([r, c])
    }
  }

  const seeds = shuffle(allCells)

  for (const [sr, sc] of seeds) {
    if (grid[sr][sc] !== -1) continue

    // BFS to grow region
    const queue: [number, number][] = [[sr, sc]]
    const region: [number, number][] = []
    grid[sr][sc] = regionId

    while (queue.length > 0 && region.length < targetSize) {
      const [r, c] = queue.shift()!
      region.push([r, c])

      const neighbors = shuffle([...DIRS].map(([dr, dc]) => [r + dr, c + dc] as [number, number]))

      for (const [nr, nc] of neighbors) {
        if (
          nr >= 0 && nr < height && nc >= 0 && nc < width &&
          grid[nr][nc] === -1 && region.length + queue.length < targetSize
        ) {
          grid[nr][nc] = regionId
          queue.push([nr, nc])
        }
      }
    }

    if (region.length >= minRegionSize) {
      regionId++
    } else {
      // Merge small region into an adjacent region
      for (const [r, c] of region) {
        let merged = false
        for (const [dr, dc] of DIRS) {
          const nr = r + dr
          const nc = c + dc
          if (nr >= 0 && nr < height && nc >= 0 && nc < width && grid[nr][nc] !== -1 && grid[nr][nc] !== regionId) {
            grid[r][c] = grid[nr][nc]
            merged = true
            break
          }
        }
        if (!merged) grid[r][c] = -1
      }
    }
  }

  // Fix any remaining -1 cells by merging with neighbors
  let changed = true
  while (changed) {
    changed = false
    for (let r = 0; r < height; r++) {
      for (let c = 0; c < width; c++) {
        if (grid[r][c] === -1) {
          for (const [dr, dc] of DIRS) {
            const nr = r + dr
            const nc = c + dc
            if (nr >= 0 && nr < height && nc >= 0 && nc < width && grid[nr][nc] !== -1) {
              grid[r][c] = grid[nr][nc]
              changed = true
              break
            }
          }
        }
      }
    }
  }

  return grid
}

// ── LITS Generation ─────────────────────────────────────────────────────────

export function generateLITS(difficulty: string): LITSState {
  const diffLower = difficulty.toLowerCase() as keyof typeof DIFFICULTIES
  const config = DIFFICULTIES[diffLower] || DIFFICULTIES.medium
  const { width, height, regionCount } = config

  let best: LITSState | null = null

  for (let attempt = 0; attempt < 30; attempt++) {
    const regionGrid = generateRegions(width, height, regionCount)

    // Find unique regions and their cells
    const regionCells = new Map<number, [number, number][]>()
    for (let r = 0; r < height; r++) {
      for (let c = 0; c < width; c++) {
        const id = regionGrid[r][c]
        if (!regionCells.has(id)) regionCells.set(id, [])
        regionCells.get(id)!.push([r, c])
      }
    }

    // Filter regions with at least 4 cells
    const validRegions = [...regionCells.entries()].filter(([, cells]) => cells.length >= 4)

    if (validRegions.length < 3) continue

    // Remap region IDs to consecutive
    const remapped: number[][] = Array.from({ length: height }, () => Array(width).fill(-1))
    const regionList: [number, number][][] = []

    validRegions.forEach(([oldId, cells], newId) => {
      regionList.push(cells)
      for (const [r, c] of cells) {
        remapped[r][c] = newId
      }
    })

    // Assign unclaimed cells to nearest valid region
    let hasUnclaimed = true
    while (hasUnclaimed) {
      hasUnclaimed = false
      for (let r = 0; r < height; r++) {
        for (let c = 0; c < width; c++) {
          if (remapped[r][c] === -1) {
            for (const [dr, dc] of DIRS) {
              const nr = r + dr
              const nc = c + dc
              if (nr >= 0 && nr < height && nc >= 0 && nc < width && remapped[nr][nc] !== -1) {
                remapped[r][c] = remapped[nr][nc]
                regionList[remapped[nr][nc]].push([r, c])
                break
              }
            }
            if (remapped[r][c] === -1) hasUnclaimed = true
          }
        }
      }
    }

    // Try to place tetrominoes
    const placement = tryPlaceTetrominoes(remapped, regionList, width, height)

    if (placement) {
      // Build game state (no shading — player starts blank)
      const grid: LITSCell[][] = Array.from({ length: height }, (_, r) =>
        Array.from({ length: width }, (_, c) => ({
          regionId: remapped[r][c],
          shaded: false,
        })),
      )

      best = {
        grid,
        width,
        height,
        regionCount: regionList.length,
        gameType: 'lits',
      }
      break
    }
  }

  if (!best) {
    // Fallback: simple grid partition
    best = generateFallback(width, height)
  }

  return best
}

function tryPlaceTetrominoes(
  regionGrid: number[][],
  regionList: [number, number][][],
  width: number,
  height: number,
): Map<number, [number, number][]> | null {
  const shapes: TetrominoShape[] = ['L', 'I', 'T', 'S']
  const placement = new Map<number, [number, number][]>()
  const shadedSet = new Set<string>()
  const shapeMap = new Map<number, TetrominoShape>()

  const canPlace = (
    regionIdx: number,
    cells: [number, number][],
    shape: TetrominoShape,
  ): boolean => {
    // Check 2x2 rule
    for (const [r, c] of cells) {
      const testSet = new Set([...shadedSet, ...cells.map(cc => `${cc[0]},${cc[1]}`)])
      if (
        testSet.has(`${r},${c}`) &&
        testSet.has(`${r+1},${c}`) &&
        testSet.has(`${r},${c+1}`) &&
        testSet.has(`${r+1},${c+1}`)
      ) {
        return false
      }
    }

    // Check same-shape not touching orthogonally
    for (const [r, c] of cells) {
      for (const [dr, dc] of DIRS) {
        const nr = r + dr
        const nc = c + dc
        if (nr >= 0 && nr < height && nc >= 0 && nc < width) {
          const neighborRegion = regionGrid[nr][nc]
          if (neighborRegion !== regionIdx && shapeMap.get(neighborRegion) === shape) {
            // This neighbor belongs to a different region with the same shape
            if (shadedSet.has(`${nr},${nc}`)) return false
          }
        }
      }
    }

    return true
  }

  const solve = (idx: number): boolean => {
    if (idx === regionList.length) {
      // Check global connectivity of all shaded cells
      return checkShadedConnectivity(shadedSet, width, height)
    }

    const regionCells = regionList[idx]
    const regionCellSet = new Set(regionCells.map(c => `${c[0]},${c[1]}`))

    // Try each shape in each rotation
    for (const shape of shuffle([...shapes])) {
      const rotations = TETROMINO_ROTATIONS[shape]

      for (const rotation of shuffle([...rotations])) {
        // Try placing this rotation at each possible offset within the region
        for (const [baseR, baseC] of shuffle([...regionCells])) {
          const placed: [number, number][] = rotation.map(([dr, dc]) => [baseR + dr, baseC + dc] as [number, number])

          // Check all cells are within the region
          let allInRegion = true
          for (const [r, c] of placed) {
            if (!regionCellSet.has(`${r},${c}`)) {
              allInRegion = false
              break
            }
          }
          if (!allInRegion) continue

          if (canPlace(idx, placed, shape)) {
            // Place the tetromino
            placement.set(idx, placed)
            shapeMap.set(idx, shape)
            for (const [r, c] of placed) shadedSet.add(`${r},${c}`)

            if (solve(idx + 1)) return true

            // Backtrack
            placement.delete(idx)
            shapeMap.delete(idx)
            for (const [r, c] of placed) shadedSet.delete(`${r},${c}`)
          }
        }
      }
    }

    return false
  }

  return solve(0) ? placement : null
}

function checkShadedConnectivity(shadedSet: Set<string>, _width: number, _height: number): boolean {
  if (shadedSet.size === 0) return true

  const cells = [...shadedSet]
  const visited = new Set<string>()
  const queue = [cells[0]]
  visited.add(cells[0])

  while (queue.length > 0) {
    const cell = queue.shift()!
    const [r, c] = cell.split(',').map(Number)

    for (const [dr, dc] of DIRS) {
      const key = `${r + dr},${c + dc}`
      if (shadedSet.has(key) && !visited.has(key)) {
        visited.add(key)
        queue.push(key)
      }
    }
  }

  return visited.size === shadedSet.size
}

function generateFallback(width: number, height: number): LITSState {
  // Simple grid: divide into rectangular regions of ~6 cells
  const grid: LITSCell[][] = Array.from({ length: height }, () =>
    Array.from({ length: width }, () => ({ regionId: 0, shaded: false })),
  )

  let regionId = 0
  const regW = 3
  const regH = 2

  for (let r = 0; r < height; r += regH) {
    for (let c = 0; c < width; c += regW) {
      for (let dr = 0; dr < regH && r + dr < height; dr++) {
        for (let dc = 0; dc < regW && c + dc < width; dc++) {
          grid[r + dr][c + dc].regionId = regionId
        }
      }
      regionId++
    }
  }

  return { grid, width, height, regionCount: regionId, gameType: 'lits' }
}

// ── Validation ──────────────────────────────────────────────────────────────

export function checkLITSWin(state: LITSState): boolean {
  const { grid, width, height, regionCount } = state

  // 1. Each region must have exactly 4 shaded cells forming a valid tetromino
  const regionShaded = new Map<number, [number, number][]>()
  for (let r = 0; r < height; r++) {
    for (let c = 0; c < width; c++) {
      if (grid[r][c].shaded) {
        const rid = grid[r][c].regionId
        if (!regionShaded.has(rid)) regionShaded.set(rid, [])
        regionShaded.get(rid)!.push([r, c])
      }
    }
  }

  // Must have shading in every region
  const allRegionIds = new Set<number>()
  for (let r = 0; r < height; r++) {
    for (let c = 0; c < width; c++) {
      allRegionIds.add(grid[r][c].regionId)
    }
  }

  if (regionShaded.size !== allRegionIds.size) return false

  const regionShapes = new Map<number, TetrominoShape>()

  for (const [rid, cells] of regionShaded) {
    if (cells.length !== 4) return false

    // Check contiguity
    const cellSet = new Set(cells.map(c => `${c[0]},${c[1]}`))
    const visited = new Set<string>()
    const queue = [cells[0]]
    visited.add(`${cells[0][0]},${cells[0][1]}`)

    while (queue.length > 0) {
      const [r, c] = queue.shift()!
      for (const [dr, dc] of DIRS) {
        const key = `${r + dr},${c + dc}`
        if (cellSet.has(key) && !visited.has(key)) {
          visited.add(key)
          queue.push([r + dr, c + dc])
        }
      }
    }
    if (visited.size !== 4) return false

    // Classify shape
    const shape = classifyTetromino(cells)
    if (!shape) return false
    regionShapes.set(rid, shape)
  }

  // 2. No 2x2 block fully shaded
  for (let r = 0; r < height - 1; r++) {
    for (let c = 0; c < width - 1; c++) {
      if (
        grid[r][c].shaded &&
        grid[r+1][c].shaded &&
        grid[r][c+1].shaded &&
        grid[r+1][c+1].shaded
      ) {
        return false
      }
    }
  }

  // 3. Same-shape tetrominoes don't touch orthogonally across regions
  for (const [rid, cells] of regionShaded) {
    const shape = regionShapes.get(rid)!
    for (const [r, c] of cells) {
      for (const [dr, dc] of DIRS) {
        const nr = r + dr
        const nc = c + dc
        if (nr >= 0 && nr < height && nc >= 0 && nc < width) {
          const neighborRid = grid[nr][nc].regionId
          if (neighborRid !== rid && grid[nr][nc].shaded) {
            if (regionShapes.get(neighborRid) === shape) {
              return false
            }
          }
        }
      }
    }
  }

  // 4. Global connectivity of all shaded cells
  const allShaded: [number, number][] = []
  for (let r = 0; r < height; r++) {
    for (let c = 0; c < width; c++) {
      if (grid[r][c].shaded) allShaded.push([r, c])
    }
  }

  if (allShaded.length === 0) return false

  const shadedKeys = new Set(allShaded.map(c => `${c[0]},${c[1]}`))
  const visited = new Set<string>()
  const queue: [number, number][] = [allShaded[0]]
  visited.add(`${allShaded[0][0]},${allShaded[0][1]}`)

  while (queue.length > 0) {
    const [r, c] = queue.shift()!
    for (const [dr, dc] of DIRS) {
      const key = `${r + dr},${c + dc}`
      if (shadedKeys.has(key) && !visited.has(key)) {
        visited.add(key)
        queue.push([r + dr, c + dc])
      }
    }
  }

  return visited.size === allShaded.length
}

export function getLITSConflicts(state: LITSState): Set<string> {
  const conflicts = new Set<string>()
  const { grid, width, height } = state

  // Check region shading count
  const regionShaded = new Map<number, [number, number][]>()
  for (let r = 0; r < height; r++) {
    for (let c = 0; c < width; c++) {
      if (grid[r][c].shaded) {
        const rid = grid[r][c].regionId
        if (!regionShaded.has(rid)) regionShaded.set(rid, [])
        regionShaded.get(rid)!.push([r, c])
      }
    }
  }

  for (const [, cells] of regionShaded) {
    if (cells.length > 4) {
      for (const [r, c] of cells) conflicts.add(`${r},${c}`)
    }
  }

  // Check 2x2 violations
  for (let r = 0; r < height - 1; r++) {
    for (let c = 0; c < width - 1; c++) {
      if (
        grid[r][c].shaded &&
        grid[r+1][c].shaded &&
        grid[r][c+1].shaded &&
        grid[r+1][c+1].shaded
      ) {
        conflicts.add(`${r},${c}`)
        conflicts.add(`${r+1},${c}`)
        conflicts.add(`${r},${c+1}`)
        conflicts.add(`${r+1},${c+1}`)
      }
    }
  }

  return conflicts
}
