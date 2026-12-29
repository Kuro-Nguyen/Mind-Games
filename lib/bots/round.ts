import { generatePuzzle as sudoku } from '../sudoku'
import { generatePuzzle as shikaku, DIFFICULTIES as sizes } from '../shikaku'
import { generateBoard as minefield, revealCell, DIFFICULTIES as fields } from '../minesweeper'
import { generateWaterSort } from '../watersort'
import { generateKakuro } from '../kakuro'
import { generateQueens } from '../queens'
import { generatePipes } from '../pipes'
import { generateBinairo } from '../binairo'
import { generateBridges } from '../bridges'
import { generateFutoshiki } from '../futoshiki'
import { generateLightUp } from '../light-up'
import { generateShiftMaze } from '../shift-maze'
import { generateTentsAndTrees } from '../tents-and-trees'
import { generateFogLabyrinth } from '../fog-labyrinth'
import { generateGlyphMatchBoard } from '../glyph-match'
import { solveSudoku, solveBinairo, solveFutoshiki, solveKakuro } from './numbers'
import { solveLights, solveQueens, solveShikaku, solveTents } from './placement'
import { solvePipes, solveBridges } from './networks'
import { solveMines, exploreFog, solveGlyphs } from './hidden'
import { solveWater, solveShift } from './paths'
import type { Move } from './moves'
import { isGridGame, type GridState, type GridGame } from '../grid-puzzles'
import { prepareGridRound } from './grid'
import { bots, type Settings, type Bot } from './roster'

export function generateBoard({ game, difficulty }: Settings, route: Move[] = []) {
  const d = difficulty.toLowerCase() as keyof typeof fields
  switch (game) {
    case 'sudoku': {
      const { puzzle } = sudoku(d)
      return { gameType: game, puzzle, board: puzzle } as const
    }
    case 'shikaku': {
      const { grid } = shikaku(sizes[d].size)
      return { gameType: game as 'shikaku', grid, rectangles: [] as import('../shikaku').Rectangle[] }
    }
    case 'minesweeper': {
      const { rows, cols, mines } = fields[d]
      // Both racers see the same safe opening, with no first-click advantage.
      const { board } = revealCell(minefield(rows, cols, mines, 0, 0), 0, 0)
      return { gameType: game, mines, board } as const
    }
    case 'water-sort': return { gameType: game, ...generateWaterSort(d) } as const
    case 'kakuro': return { gameType: game, ...generateKakuro(d) } as const
    case 'queens': return { gameType: game, ...generateQueens(d) } as const
    case 'pipes': return { gameType: game, ...generatePipes(d) } as const
    case 'binairo': return { gameType: game, ...generateBinairo(d) } as const
    case 'bridges': return generateBridges(d)
    case 'futoshiki': return generateFutoshiki(d)
    case 'light-up': return generateLightUp(d)
    case 'shift-maze': {
      const shifts: { axis: string, index: number, dir: number }[] = []
      const board = generateShiftMaze(d, (axis, index, dir) => shifts.push({ axis, index, dir }))
      for (const { axis, index, dir } of shifts.reverse()) {
        route.push({ action: 'play', target: axis === 'row' ? index : index + board.rows, value: -dir })
      }
      return board
    }
    case 'tents-and-trees': return generateTentsAndTrees(d)
    case 'fog-labyrinth': return generateFogLabyrinth(d)
    case 'glyph-match': return generateGlyphMatchBoard(difficulty)
    default: throw new Error('Unsupported puzzle')
  }
}

type ClassicBoard = ReturnType<typeof generateBoard>
export type Board = ClassicBoard | GridState

function solve(board: ClassicBoard, bot: Bot, route: Move[]): Move[] {
  switch (board.gameType) {
    case 'sudoku': return solveSudoku(board.puzzle)
    case 'minesweeper': return solveMines(board.board, board.mines, bot)
    case 'shikaku': return solveShikaku(board.grid)
    case 'water-sort': return solveWater(board, bot)
    case 'kakuro': return solveKakuro(board)
    case 'queens': return solveQueens(board)
    case 'pipes': return solvePipes(board)
    case 'binairo': return solveBinairo(board)
    case 'bridges': return solveBridges(board)
    case 'futoshiki': return solveFutoshiki(board)
    case 'light-up': return solveLights(board)
    case 'shift-maze': return solveShift(board, bot, route)
    case 'tents-and-trees': return solveTents(board)
    case 'fog-labyrinth': return exploreFog(board, bot)
    case 'glyph-match': return solveGlyphs(board, bot)
  }
}

export function plan(board: ClassicBoard, bot: Bot, route: Move[] = []) {
  return solve(structuredClone(board), bot, route)
}

const effort: Record<ClassicBoard['gameType'], number> = {
  sudoku: 1.65, shikaku: 1.8, minesweeper: .48, 'water-sort': 1.45, kakuro: 2.25,
  queens: 3.8, pipes: .41, binairo: .94, bridges: 1.75, futoshiki: 1.75,
  'light-up': 2.25, 'shift-maze': 2.7, 'tents-and-trees': 2.45, 'fog-labyrinth': .15, 'glyph-match': .95,
}

export interface Tick {
  at: number
  percent: number
  action: Move['action'] | GridGame | 'think' | 'revise'
  count: number
}

export function timeline(board: ClassicBoard, moves: Move[], bot: Bot) {
  const [min, max] = bot.pace
  const ticks: Tick[] = [{ at: 0, percent: 0, action: 'think', count: 0 }]
  let at = 1200
  for (const [i, step] of moves.entries()) {
    const pace = (min + Math.random() * (max - min)) * effort[board.gameType]
    at += Math.max(120, Math.round(pace * 1000))
    // Visible puzzles: spend time reviewing tentative deductions. Hidden games
    // already account for real misses, guesses and detours in their moves.
    if ((step.action === 'play' || step.action === 'turn') && step.progress === undefined && Math.random() < bot.mistake) {
      ticks.push({ at, percent: ticks[ticks.length - 1].percent, count: i, action: 'revise' })
      at += Math.round(1000 + pace * 1500)
    }
    const percent = i + 1 === moves.length ? 100 : Math.min(99, Math.floor(100 * (step.progress ?? (i + 1) / moves.length)))
    ticks.push({ at, percent, action: step.action, count: i + 1 })
    if (step.action === 'mine') {
      at += 5000
      ticks.push({ at, percent, action: 'think', count: i + 1 })
    }
    if (step.action === 'miss') at += 850
  }
  return ticks
}

export interface Round { board: Board, ticks: Tick[] }

export function prepareRound(settings: Settings): Round {
  const bot = bots[settings.bot]
  if (isGridGame(settings.game)) return prepareGridRound(settings.game, settings.difficulty, bot)
  for (let attempt = 0; attempt < 8; attempt++) {
    const route: Move[] = []
    const board = generateBoard(settings, route)
    const moves = plan(board, bot, route)
    if (moves.length) return { board, ticks: timeline(board, moves, bot) }
  }
  throw new Error('No verified route')
}
