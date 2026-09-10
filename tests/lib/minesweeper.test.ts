import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import {
  checkWinCondition,
  createEmptyBoard,
  flagCell,
  generateBoard,
  revealAllMines,
  revealCell,
// @ts-expect-error Node's native TypeScript loader requires explicit .ts extensions.
} from '../../lib/minesweeper.ts'

describe('Minesweeper board generation', () => {
  it('creates independent cells with the expected defaults', () => {
    const board = createEmptyBoard(2, 3)

    assert.equal(board.length, 2)
    assert.ok(board.every((row) => row.length === 3))
    assert.deepEqual(board[0][0], {
      isMine: false,
      isRevealed: false,
      isFlagged: false,
      adjacentMines: 0,
    })

    board[0][0].isFlagged = true
    assert.equal(board[0][1].isFlagged, false)
    assert.equal(board[1][0].isFlagged, false)
  })

  it('protects the first click neighborhood and calculates every mine count', () => {
    const board = generateBoard(6, 6, 8, 2, 2)
    const mineCount = board.flat().filter((cell) => cell.isMine).length

    assert.equal(mineCount, 8)
    for (let row = 1; row <= 3; row++) {
      for (let col = 1; col <= 3; col++) {
        assert.equal(board[row][col].isMine, false)
      }
    }

    for (let row = 0; row < 6; row++) {
      for (let col = 0; col < 6; col++) {
        if (board[row][col].isMine) continue
        let expected = 0
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            if (dr === 0 && dc === 0) continue
            if (board[row + dr]?.[col + dc]?.isMine) expected++
          }
        }
        assert.equal(board[row][col].adjacentMines, expected, `cell ${row},${col}`)
      }
    }
  })
})

describe('Minesweeper interactions', () => {
  it('reveals a mine, reports the hit, and leaves the input untouched', () => {
    const board = createEmptyBoard(1, 2)
    board[0][1].isMine = true

    const result = revealCell(board, 0, 1)

    assert.equal(result.hitMine, true)
    assert.equal(result.board[0][1].isRevealed, true)
    assert.equal(board[0][1].isRevealed, false)
    assert.notEqual(result.board[0][1], board[0][1])
  })

  it('flood-fills empty cells while preserving flags', () => {
    const board = createEmptyBoard(3, 3)
    board[0][2].isFlagged = true

    const { board: revealed, hitMine } = revealCell(board, 1, 1)

    assert.equal(hitMine, false)
    assert.equal(revealed.flat().filter((cell) => cell.isRevealed).length, 8)
    assert.equal(revealed[0][2].isRevealed, false)
    assert.equal(revealed[0][2].isFlagged, true)
    assert.equal(board[1][1].isRevealed, false)
  })

  it('does not expand past a numbered cell', () => {
    const board = createEmptyBoard(1, 3)
    board[0][1].adjacentMines = 1

    const { board: revealed } = revealCell(board, 0, 1)

    assert.equal(revealed[0][0].isRevealed, false)
    assert.equal(revealed[0][1].isRevealed, true)
    assert.equal(revealed[0][2].isRevealed, false)
  })

  it('toggles flags only on hidden cells and does not mutate the input', () => {
    const board = createEmptyBoard(1, 2)
    const flagged = flagCell(board, 0, 0)
    const unflagged = flagCell(flagged, 0, 0)

    assert.equal(board[0][0].isFlagged, false)
    assert.equal(flagged[0][0].isFlagged, true)
    assert.equal(unflagged[0][0].isFlagged, false)

    board[0][1].isRevealed = true
    assert.equal(flagCell(board, 0, 1)[0][1].isFlagged, false)
  })

  it('wins once every safe cell is revealed, regardless of mine flags', () => {
    const board = createEmptyBoard(1, 2)
    board[0][0].isMine = true
    assert.equal(checkWinCondition(board), false)

    board[0][1].isRevealed = true
    assert.equal(checkWinCondition(board), true)
  })

  it('reveals all and only mines without mutating the board', () => {
    const board = createEmptyBoard(2, 2)
    board[0][0].isMine = true
    board[1][1].isMine = true

    const revealed = revealAllMines(board)

    assert.equal(revealed[0][0].isRevealed, true)
    assert.equal(revealed[1][1].isRevealed, true)
    assert.equal(revealed[0][1].isRevealed, false)
    assert.equal(board[0][0].isRevealed, false)
  })
})
