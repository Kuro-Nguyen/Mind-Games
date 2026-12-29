export type WaterSortState = {
  tubes: string[][]
  capacity: number
  tubeCount?: number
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

type PourStep = { from: number; to: number }

// The database omits empty children, including empty tubes at the end.
export function restoreTubes(state: WaterSortState): string[][] {
  const entries = Object.entries(state.tubes ?? {})
  const occupied = entries.reduce((total, [, t]) => total + (t?.length ?? 0), 0)
  const legacyCount = Math.ceil(occupied / state.capacity) + 2
  const length = Math.max(state.tubeCount ?? legacyCount, ...entries.map(([i]) => Number(i) + 1))
  return Array.from({ length }, (_, i) => state.tubes[i] ?? [])
}

export function buildWaterSort(difficulty: string, random = Math.random) {
  const colors = ({ medium: 5, hard: 8, extreme: 12 } as Record<string, number>)[difficulty.toLowerCase()] ?? 3
  const capacity = 4
  const tubes: string[][] = Array.from({ length: colors + 2 }, (_, i) =>
    i < colors ? Array<string>(capacity).fill(COLORS[i]) : [])
  const solution: PourStep[] = []
  // Each backwards step must be exactly reversible by the game's maximal pour.
  // Never uncover a different color or merge onto the same color.
  for (let step = 0; step < colors * 5; step++) {
    const moves: Array<PourStep & { count: number; priority: number }> = []
    for (const [from, src] of tubes.entries()) {
      if (!src.length) continue
      const color = src.at(-1)
      let group = 1
      while (group < src.length && src[src.length - group - 1] === color) group++
      for (const [to, target] of tubes.entries()) {
        if (target.at(-1) === color || target.length === capacity) continue
        for (let count = 1; count <= Math.min(group, capacity - target.length); count++) {
          if (count === group && (count < src.length || !target.length)) continue
          // Keep making new boundaries instead of moving uniform tubes around.
          const priority = target.length ? 3 : 0
          moves.push({ from, to, count, priority: priority + Number(count < src.length) })
        }
      }
    }
    if (!moves.length) break
    const best = Math.max(...moves.map(m => m.priority))
    const choices = moves.filter(m => m.priority === best)
    const { from, to, count } = choices[Math.floor(random() * choices.length)]
    tubes[to].push(...tubes[from].splice(-count))
    solution.unshift({ from: to, to: from })
  }
  return { state: { tubes, capacity, tubeCount: tubes.length }, solution }
}

export function generateWaterSort(difficulty: string): WaterSortState {
  return buildWaterSort(difficulty).state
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
