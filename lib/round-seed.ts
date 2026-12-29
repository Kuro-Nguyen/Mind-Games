import { generatePuzzle as generateSudoku } from './sudoku'
import { generateBoard as generateMinesweeper, DIFFICULTIES as MINESWEEPER_DIFFS } from './minesweeper'
import { generatePuzzle as generateShikaku, DIFFICULTIES as SHIKAKU_DIFFS } from './shikaku'
import { generateKakuro } from './kakuro'
import { generateWaterSort } from './watersort'
import { generateQueens } from './queens'
import { generatePipes } from './pipes'
import { generateBinairo } from './binairo'
import { generateBridges } from './bridges'
import { generateFutoshiki } from './futoshiki'
import { generateLightUp } from './light-up'
import { generateShiftMaze } from './shift-maze'
import { generateTentsAndTrees } from './tents-and-trees'
import { generateFogLabyrinth } from './fog-labyrinth'
import { buildGridPuzzle, isGridGame } from './grid-puzzles'
import { generateGlyphMatchBoard } from './glyph-match'

import type { Board, Difficulty } from './pvp'

// All rounds share the same generators, including the first round.
export function roundSeed(firstGame: string, difficulty: Difficulty, timeLimit: number): Board {
  let board_state: Record<string, unknown>
  if (isGridGame(firstGame)) {
    board_state = { ...buildGridPuzzle(firstGame, difficulty).state, timeLimit }
  } else if (firstGame === 'sudoku') {
    const { puzzle, solution } = generateSudoku(difficulty.toLowerCase() as 'easy' | 'medium' | 'hard' | 'extreme')
    board_state = { puzzle, solution, timeLimit, gameType: firstGame }
  } else if (firstGame === 'minesweeper') {
    const diff = MINESWEEPER_DIFFS[difficulty.toLowerCase() as keyof typeof MINESWEEPER_DIFFS]
    const board = generateMinesweeper(diff.rows, diff.cols, diff.mines, 0, 0)
    board_state = { board, mines: diff.mines, timeLimit, gameType: firstGame }
  } else if (firstGame === 'shikaku') {
    const { grid, solutionRects } = generateShikaku(SHIKAKU_DIFFS[difficulty.toLowerCase() as keyof typeof SHIKAKU_DIFFS].size)
    board_state = { grid, solutionRects, rectangles: [], timeLimit, gameType: firstGame }
  } else if (firstGame === 'kakuro') {
    const state = generateKakuro(difficulty.toLowerCase())
    board_state = { ...state, timeLimit, gameType: firstGame }
  } else if (firstGame === 'water-sort') {
    const state = generateWaterSort(difficulty.toLowerCase())
    board_state = { ...state, timeLimit, gameType: firstGame }
  } else if (firstGame === 'queens') {
    const state = generateQueens(difficulty.toLowerCase())
    board_state = { ...state, timeLimit, gameType: firstGame }
  } else if (firstGame === 'pipes') {
    const state = generatePipes(difficulty.toLowerCase())
    board_state = { ...state, timeLimit, gameType: firstGame }
  } else if (firstGame === 'binairo') {
    const state = generateBinairo(difficulty.toLowerCase())
    board_state = { ...state, timeLimit, gameType: firstGame }
  } else if (firstGame === 'bridges') {
    const state = generateBridges(difficulty.toLowerCase())
    board_state = { ...state, timeLimit, gameType: firstGame }
  } else if (firstGame === 'futoshiki') {
    const state = generateFutoshiki(difficulty.toLowerCase())
    board_state = { ...state, timeLimit, gameType: firstGame }

  } else if (firstGame === 'light-up') {
    const state = generateLightUp(difficulty.toLowerCase())
    board_state = { ...state, timeLimit, gameType: firstGame }
  } else if (firstGame === 'shift-maze') {
    const state = generateShiftMaze(difficulty.toLowerCase())
    board_state = { ...state, timeLimit, gameType: firstGame }
  } else if (firstGame === 'tents-and-trees') {
    const state = generateTentsAndTrees(difficulty.toLowerCase())
    board_state = { ...state, timeLimit, gameType: firstGame }
  } else if (firstGame === 'fog-labyrinth') {
    const state = generateFogLabyrinth(difficulty.toLowerCase())
    board_state = { ...state, timeLimit, gameType: firstGame }
  } else if (firstGame === 'glyph-match') {
    const state = generateGlyphMatchBoard(difficulty)
    board_state = { ...state, timeLimit }
  } else {
    throw new Error('Unknown game: ' + firstGame)
  }
  return board_state as Board
}
