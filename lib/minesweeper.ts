export interface MinesweeperCell {
  isMine: boolean
  isRevealed: boolean
  isFlagged: boolean
  adjacentMines: number
}

export type MinesweeperBoard = MinesweeperCell[][]

export interface MinesweeperState {
  board: MinesweeperBoard
  status: 'playing' | 'won' | 'lost'
}

export const DIFFICULTIES = {
  easy: { rows: 9, cols: 9, mines: 10 },
  medium: { rows: 16, cols: 16, mines: 40 },
  hard: { rows: 16, cols: 30, mines: 99 },
  extreme: { rows: 24, cols: 30, mines: 180 },
}

export function createEmptyBoard(rows: number, cols: number): MinesweeperBoard {
  return Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => ({
      isMine: false,
      isRevealed: false,
      isFlagged: false,
      adjacentMines: 0,
    }))
  )
}

function getNeighbors(row: number, col: number, rows: number, cols: number) {
  const neighbors = []
  for (let r = Math.max(0, row - 1); r <= Math.min(rows - 1, row + 1); r++) {
    for (let c = Math.max(0, col - 1); c <= Math.min(cols - 1, col + 1); c++) {
      if (r !== row || c !== col) {
        neighbors.push({ r, c })
      }
    }
  }
  return neighbors
}

export function generateBoard(
  rows: number,
  cols: number,
  mines: number,
  firstClickRow: number,
  firstClickCol: number
): MinesweeperBoard {
  const board = createEmptyBoard(rows, cols)

  // Determine safe cells (first click and its neighbors)
  const safeCells = new Set<string>()
  if (firstClickRow !== -1 && firstClickCol !== -1) {
    safeCells.add(`${firstClickRow},${firstClickCol}`)
    for (const { r, c } of getNeighbors(firstClickRow, firstClickCol, rows, cols)) {
      safeCells.add(`${r},${c}`)
    }
  }

  // Place mines
  let minesPlaced = 0
  while (minesPlaced < mines) {
    const r = Math.floor(Math.random() * rows)
    const c = Math.floor(Math.random() * cols)
    const key = `${r},${c}`

    if (!board[r][c].isMine && !safeCells.has(key)) {
      board[r][c].isMine = true
      minesPlaced++
    }
  }

  // Calculate adjacent mines
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (board[r][c].isMine) continue
      let count = 0
      for (const { r: nr, c: nc } of getNeighbors(r, c, rows, cols)) {
        if (board[nr][nc].isMine) count++
      }
      board[r][c].adjacentMines = count
    }
  }

  return board
}

export function revealCell(
  board: MinesweeperBoard,
  row: number,
  col: number
): { board: MinesweeperBoard; hitMine: boolean } {
  const rows = board.length
  const cols = board[0].length

  // Create a deep copy to avoid mutating the original
  const newBoard = board.map(r => r.map(c => ({ ...c })))

  if (newBoard[row][col].isRevealed || newBoard[row][col].isFlagged) {
    return { board: newBoard, hitMine: false }
  }

  if (newBoard[row][col].isMine) {
    newBoard[row][col].isRevealed = true
    return { board: newBoard, hitMine: true }
  }

  // Iterative flood fill for revealing empty cells
  const stack = [{ r: row, c: col }]

  while (stack.length > 0) {
    const { r, c } = stack.pop()!
    const cell = newBoard[r][c]

    if (!cell.isRevealed && !cell.isFlagged) {
      cell.isRevealed = true

      if (cell.adjacentMines === 0) {
        for (const { r: nr, c: nc } of getNeighbors(r, c, rows, cols)) {
          if (!newBoard[nr][nc].isRevealed && !newBoard[nr][nc].isFlagged) {
            stack.push({ r: nr, c: nc })
          }
        }
      }
    }
  }

  return { board: newBoard, hitMine: false }
}

export function flagCell(
  board: MinesweeperBoard,
  row: number,
  col: number
): MinesweeperBoard {
  const newBoard = board.map(r => r.map(c => ({ ...c })))
  const cell = newBoard[row][col]

  if (!cell.isRevealed) {
    cell.isFlagged = !cell.isFlagged
  }

  return newBoard
}

export function checkWinCondition(board: MinesweeperBoard): boolean {
  for (let r = 0; r < board.length; r++) {
    for (let c = 0; c < board[0].length; c++) {
      const cell = board[r][c]
      if (!cell.isMine && !cell.isRevealed) {
        return false
      }
    }
  }
  return true
}

export function revealAllMines(board: MinesweeperBoard): MinesweeperBoard {
  const newBoard = board.map(r => r.map(c => ({ ...c })))
  for (let r = 0; r < newBoard.length; r++) {
    for (let c = 0; c < newBoard[0].length; c++) {
      if (newBoard[r][c].isMine) {
        newBoard[r][c].isRevealed = true
      }
    }
  }
  return newBoard
}
