'use client'

import { cn } from '@/lib/utils'

export type Cell = {
  value: number | null
  given: boolean
  notes?: number[]
}

type SudokuBoardProps = {
  board: Cell[][]
  selected: { row: number; col: number } | null
  conflicts: Set<string>
  onSelect: (row: number, col: number) => void
}

export function SudokuBoard({ board, selected, conflicts, onSelect }: SudokuBoardProps) {
  return (
    <div className="grid grid-cols-9 overflow-hidden rounded-lg border-2 border-border bg-card">
      {board.map((rowCells, row) =>
        rowCells.map((cell, col) => {
          const key = `${row}-${col}`
          const isSelected = selected?.row === row && selected?.col === col
          const isConflict = conflicts.has(key)

          const inScope =
            selected != null &&
            !isSelected &&
            (selected.row === row ||
              selected.col === col ||
              (Math.floor(selected.row / 3) === Math.floor(row / 3) &&
                Math.floor(selected.col / 3) === Math.floor(col / 3)))

          const sameValue =
            selected != null &&
            !isSelected &&
            cell.value != null &&
            board[selected.row][selected.col].value === cell.value

          return (
            <button
              key={key}
              type="button"
              onClick={() => onSelect(row, col)}
              aria-label={`Row ${row + 1}, column ${col + 1}${
                cell.value ? `, value ${cell.value}` : ', empty'
              }`}
              className={cn(
                'relative flex aspect-square h-14 w-14 items-center justify-center text-2xl font-medium tabular-nums transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-foreground/50 focus-visible:ring-inset',
                'border-r border-b border-border/40',
                col === 8 && 'border-r-0',
                row === 8 && 'border-b-0',
                col % 3 === 2 && col !== 8 && 'border-r-2 border-r-border',
                row % 3 === 2 && row !== 8 && 'border-b-2 border-b-border',
                // Text colour: conflicts > given > user input
                isConflict
                  ? 'text-rose-400'
                  : cell.given
                    ? 'text-white font-bold'
                    : 'text-foreground/70',
                // Background: conflict > selected > sameValue > inScope > default
                isConflict && isSelected
                  ? 'bg-rose-950/50 ring-1 ring-inset ring-rose-500/50'
                  : isConflict
                    ? 'bg-rose-950/30'
                    : isSelected
                      ? 'bg-white/[0.08] ring-1 ring-inset ring-white/20'
                      : sameValue
                        ? 'bg-white/[0.04]'
                        : inScope
                          ? 'bg-white/[0.02]'
                          : 'hover:bg-white/[0.04]',
              )}
            >
              {cell.value ? (
                cell.value
              ) : cell.notes && cell.notes.length > 0 ? (
                <div className="grid h-full w-full grid-cols-3 grid-rows-3 p-[2px]">
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
                    <div
                      key={n}
                      className="flex items-center justify-center text-[10px] sm:text-[11px] leading-none text-muted-foreground/80 font-normal"
                    >
                      {cell.notes!.includes(n) ? n : ''}
                    </div>
                  ))}
                </div>
              ) : null}
            </button>
          )
        }),
      )}
    </div>
  )
}
