export interface Rectangle {
  id: string
  startRow: number
  startCol: number
  endRow: number
  endCol: number
  clueRow: number
  clueCol: number
  area: number
}

export type ShikakuGrid = number[][] // 0 for empty, > 0 for clue

export interface ShikakuState {
  grid: ShikakuGrid
  rectangles: Rectangle[]
  status: 'playing' | 'won' | 'lost'
}

export const DIFFICULTIES = {
  easy: { size: 5 },
  medium: { size: 10 },
  hard: { size: 15 },
  extreme: { size: 20 },
}

interface RectBounds {
  startRow: number
  startCol: number
  endRow: number
  endCol: number
}

function partition(rect: RectBounds): RectBounds[] {
  const width = rect.endCol - rect.startCol + 1
  const height = rect.endRow - rect.startRow + 1

  // Base cases: if it's too small to split safely without making a 1x1, return it
  if (width * height <= 3) {
    return [rect]
  }

  // Decide split direction. If one side is much larger, favor splitting that side.
  let splitHorizontally = Math.random() > 0.5
  if (height > width * 2) splitHorizontally = true
  else if (width > height * 2) splitHorizontally = false

  if (splitHorizontally && height >= 2) {
    const splitOffset = 1 + Math.floor(Math.random() * (height - 1))
    const splitRow = rect.startRow + splitOffset - 1

    const topRect = { ...rect, endRow: splitRow }
    const bottomRect = { ...rect, startRow: splitRow + 1 }

    const topArea = width * (topRect.endRow - topRect.startRow + 1)
    const bottomArea = width * (bottomRect.endRow - bottomRect.startRow + 1)

    if (topArea === 1 || bottomArea === 1) return [rect]

    return [...partition(topRect), ...partition(bottomRect)]
  } else if (!splitHorizontally && width >= 2) {
    const splitOffset = 1 + Math.floor(Math.random() * (width - 1))
    const splitCol = rect.startCol + splitOffset - 1

    const leftRect = { ...rect, endCol: splitCol }
    const rightRect = { ...rect, startCol: splitCol + 1 }

    const leftArea = height * (leftRect.endCol - leftRect.startCol + 1)
    const rightArea = height * (rightRect.endCol - rightRect.startCol + 1)

    if (leftArea === 1 || rightArea === 1) return [rect]

    return [...partition(leftRect), ...partition(rightRect)]
  }

  return [rect]
}

export function generatePuzzle(size: number): { grid: ShikakuGrid; solutionRects: Rectangle[] } {
  const initialRect: RectBounds = { startRow: 0, startCol: 0, endRow: size - 1, endCol: size - 1 }
  const rects = partition(initialRect)

  const grid: ShikakuGrid = Array.from({ length: size }, () => Array(size).fill(0))
  const solutionRects: Rectangle[] = []

  rects.forEach((rect, index) => {
    const width = rect.endCol - rect.startCol + 1
    const height = rect.endRow - rect.startRow + 1
    const area = width * height

    const clueRow = rect.startRow + Math.floor(Math.random() * height)
    const clueCol = rect.startCol + Math.floor(Math.random() * width)

    grid[clueRow][clueCol] = area

    solutionRects.push({
      id: `solution-${index}`,
      ...rect,
      clueRow,
      clueCol,
      area,
    })
  })

  return { grid, solutionRects }
}

export function validateRectangles(grid: ShikakuGrid, rectangles: Rectangle[]): boolean {
  const size = grid.length
  const covered = Array.from({ length: size }, () => Array(size).fill(false))
  let totalArea = 0

  for (const rect of rectangles) {
    const rWidth = rect.endCol - rect.startCol + 1
    const rHeight = rect.endRow - rect.startRow + 1
    const rArea = rWidth * rHeight

    let clueCount = 0
    let clueValue = 0

    for (let r = rect.startRow; r <= rect.endRow; r++) {
      for (let c = rect.startCol; c <= rect.endCol; c++) {
        // Check out of bounds
        if (r < 0 || r >= size || c < 0 || c >= size) return false
        // Check overlap
        if (covered[r][c]) return false
        covered[r][c] = true

        if (grid[r][c] > 0) {
          clueCount++
          clueValue = grid[r][c]
        }
      }
    }

    // Must contain exactly one clue
    if (clueCount !== 1) return false
    // Area must match clue
    if (rArea !== clueValue) return false

    totalArea += rArea
  }

  // Must cover the whole grid
  if (totalArea !== size * size) return false

  return true
}
