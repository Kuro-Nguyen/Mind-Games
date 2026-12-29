import { getBinairoConflicts } from './binairo'
import { getFutoshikiConflicts } from './futoshiki'
import { getKakuroConflicts } from './kakuro'
import { getLightUpConflicts } from './light-up'
import { getQueensConflicts } from './queens'

const measured = new Set(['sudoku', 'minesweeper', 'binairo', 'futoshiki', 'kakuro', 'light-up', 'queens'])

export function initialMistakes(game: string) {
  return measured.has(game) ? 0 : undefined
}

// Use the same conflict checks as the puzzle boards. No inferred perfect runs.
export function trackMistakes(previous: number | undefined, state: any) {
  if (previous === undefined) return undefined
  let wrong = false
  switch (state.gameType) {
    case 'minesweeper': wrong = !!state.hitMine; break
    case 'sudoku':
      if (!state.solution) return undefined
      wrong = state.board?.some((row: number[], r: number) =>
        row.some((n, c) => n && state.solution[r][c] !== n))
      break
    case 'binairo': wrong = getBinairoConflicts(state).size > 0; break
    case 'futoshiki': wrong = getFutoshikiConflicts(state).size > 0; break
    case 'kakuro': wrong = getKakuroConflicts(state.grid).size > 0; break
    case 'light-up': wrong = getLightUpConflicts(state).size > 0; break
    case 'queens': wrong = getQueensConflicts(state).size > 0; break
    default: return undefined
  }
  return previous + (wrong ? 1 : 0)
}

interface SavedGame {
  gameType: string
  difficulty: string
  updatedAt: number
  isCompleted: boolean
  isSpooky?: boolean
  currentState: { gameType?: string; hitMine?: boolean; rectangles?: unknown[] }
  timeElapsed?: number
  errorsMade?: number
  personalBest?: number
}

export function resumeSession(sessions: Record<string, SavedGame> | null, gameType: string, difficulty: string) {
  let latest: (SavedGame & { id: string }) | undefined
  for (const [id, session] of Object.entries(sessions ?? {})) {
    const board = session?.currentState
    if (!board || session.gameType !== gameType || session.difficulty !== difficulty ||
        session.isCompleted || session.isSpooky || board.hitMine || (board.gameType && board.gameType !== gameType)) continue
    if (!latest || session.updatedAt > latest.updatedAt) {
      // RTDB drops arrays with no children.
      const currentState = gameType === 'shikaku' ? { ...board, rectangles: board.rectangles ?? [] } : board
      latest = { ...session, id, currentState }
    }
  }
  return latest
}
