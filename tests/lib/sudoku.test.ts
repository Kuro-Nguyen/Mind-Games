import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import {
  generatePuzzle,
  getConflicts,
  isBoardComplete,
  isValidMove,
  type SudokuGrid,
// @ts-expect-error Node's native TypeScript loader requires explicit .ts extensions.
} from '../../lib/sudoku.ts'

const SOLVED_BOARD: SudokuGrid = [
  [5, 3, 4, 6, 7, 8, 9, 1, 2],
  [6, 7, 2, 1, 9, 5, 3, 4, 8],
  [1, 9, 8, 3, 4, 2, 5, 6, 7],
  [8, 5, 9, 7, 6, 1, 4, 2, 3],
  [4, 2, 6, 8, 5, 3, 7, 9, 1],
  [7, 1, 3, 9, 2, 4, 8, 5, 6],
  [9, 6, 1, 5, 3, 7, 2, 8, 4],
  [2, 8, 7, 4, 1, 9, 6, 3, 5],
  [3, 4, 5, 2, 8, 6, 1, 7, 9],
]

const clone = (board: SudokuGrid): SudokuGrid => board.map((row) => [...row])

describe('Sudoku validation', () => {
  it('accepts a legal value and ignores the cell current occupant', () => {
    const board = clone(SOLVED_BOARD)
    board[0][0] = 0

    assert.equal(isValidMove(board, 0, 0, 5), true)
    board[0][0] = 5
    assert.equal(isValidMove(board, 0, 0, 5), true)
  })

  it('rejects row, column, and box conflicts without mutating the board', () => {
    const board = clone(SOLVED_BOARD)
    board[0][0] = 0
    const before = clone(board)

    assert.equal(isValidMove(board, 0, 0, 3), false, 'row duplicate')
    assert.equal(isValidMove(board, 0, 0, 6), false, 'column duplicate')
    assert.equal(isValidMove(board, 0, 0, 9), false, 'box duplicate')
    assert.deepEqual(board, before)
  })

  it('reports both sides of every duplicate and never reports blanks', () => {
    const board = clone(SOLVED_BOARD)
    board[0][0] = 3 // row and box conflict with 0,1
    board[8][0] = 9 // column conflict with 6,0
    board[4][4] = 0
    board[8][8] = 0 // avoid making the new 9 a second row conflict

    assert.deepEqual([...getConflicts(board)].sort(), [
      '0-0',
      '0-1',
      '6-0',
      '8-0',
    ])
  })

  it('requires every cell to be filled and conflict-free', () => {
    assert.equal(isBoardComplete(SOLVED_BOARD), true)

    const incomplete = clone(SOLVED_BOARD)
    incomplete[8][8] = 0
    assert.equal(isBoardComplete(incomplete), false)

    const invalid = clone(SOLVED_BOARD)
    invalid[8][8] = 7
    assert.equal(isBoardComplete(invalid), false)
  })
})

describe('Sudoku generation', () => {
  it('generates a valid easy puzzle whose givens agree with its solution', () => {
    const { puzzle, solution } = generatePuzzle('easy')

    assert.equal(puzzle.length, 9)
    assert.ok(puzzle.every((row) => row.length === 9))
    assert.equal(puzzle.flat().filter((value) => value === 0).length, 36)
    assert.equal(isBoardComplete(solution), true)

    for (let row = 0; row < 9; row++) {
      for (let col = 0; col < 9; col++) {
        assert.ok(puzzle[row][col] === 0 || puzzle[row][col] === solution[row][col])
      }
    }
  })
})
