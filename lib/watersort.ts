export type WaterSortState = {
  tubes: string[][]
  capacity: number
  isSpooky?: boolean
}

const COLORS = [
  '#ef4444', // red
  '#3b82f6', // blue
  '#22c55e', // green
  '#eab308', // yellow
  '#a855f7', // purple
  '#f97316', // orange
  '#06b6d4', // cyan
  '#ec4899', // pink
  '#84cc16', // lime
  '#8b5cf6', // violet
  '#14b8a6', // teal
  '#f43f5e', // rose
]

export function generateWaterSort(difficulty: string, isSpooky?: boolean): WaterSortState {
  const normalizedDiff = (difficulty || '').toLowerCase()
  let numColors = 3
  let numEmpty = 2
  if (normalizedDiff === 'medium') {
    numColors = 5
    numEmpty = 2
  } else if (normalizedDiff === 'hard') {
    numColors = 8
    numEmpty = 2
  } else if (normalizedDiff === 'extreme') {
    numColors = 12
    numEmpty = 2
  }

  const capacity = 4
  const tubes: string[][] = []

  // Create sorted tubes
  for (let i = 0; i < numColors; i++) {
    tubes.push(Array(capacity).fill(COLORS[i]))
  }
  for (let i = 0; i < numEmpty; i++) {
    tubes.push([])
  }

  // Scramble backward (ensures solubility)
  const scrambleMoves = numColors * 50
  for (let i = 0; i < scrambleMoves; i++) {
    const validMoves: { sourceIdx: number; destIdx: number; count: number }[] = []
    
    for (let s = 0; s < tubes.length; s++) {
      if (tubes[s].length === 0) continue
      
      const sourceColor = tubes[s][tubes[s].length - 1]
      let count = 0
      for (let j = tubes[s].length - 1; j >= 0; j--) {
        if (tubes[s][j] === sourceColor) count++
        else break
      }
      
      for (let d = 0; d < tubes.length; d++) {
        if (s === d) continue
        
        const space = capacity - tubes[d].length
        if (space === 0) continue
        
        const destColor = tubes[d].length > 0 ? tubes[d][tubes[d].length - 1] : null
        if (destColor === sourceColor) continue
        
        for (let k = 1; k <= Math.min(count, space); k++) {
          validMoves.push({ sourceIdx: s, destIdx: d, count: k })
        }
      }
    }
    
    if (validMoves.length === 0) break
    
    const move = validMoves[Math.floor(Math.random() * validMoves.length)]
    for (let k = 0; k < move.count; k++) {
      tubes[move.destIdx].push(tubes[move.sourceIdx].pop()!)
    }
  }

  return {
    tubes,
    capacity,
    isSpooky,
  }
}

export function canPour(source: string[], dest: string[], capacity: number): boolean {
  if (source.length === 0) return false
  if (dest.length === capacity) return false

  const sourceColor = source[source.length - 1]
  const destColor = dest.length > 0 ? dest[dest.length - 1] : null

  if (destColor !== null && sourceColor !== destColor) return false
  return true
}

export function pour(source: string[], dest: string[], capacity: number): { newSource: string[]; newDest: string[] } {
  const newSource = [...source]
  const newDest = [...dest]

  const color = newSource[newSource.length - 1]
  while (
    newSource.length > 0 &&
    newSource[newSource.length - 1] === color &&
    newDest.length < capacity
  ) {
    newSource.pop()
    newDest.push(color)
  }

  return { newSource, newDest }
}

export function checkWaterSortWin(tubes: string[][], capacity: number): boolean {
  return tubes.every(
    (tube) =>
      tube.length === 0 || (tube.length === capacity && tube.every((c) => c === tube[0]))
  )
}
