'use client'

import { memo, useCallback, useEffect, useRef, useState } from 'react'
import { RotateCcw, Undo2 } from 'lucide-react'
import { useLanguage } from '@/components/language-provider'
import type { Board } from '@/lib/bots/round'
import { gridWon, isGridGame } from '@/lib/grid-puzzles'
import { GridPuzzleBoard } from '@/components/games/grid-puzzle-board'
import { checkGlyphMatchWin } from '@/lib/glyph-match'
import { PvpPuzzleBoard } from '@/components/pvp/puzzle-board'
import { isBoardComplete } from '@/lib/sudoku'
import { checkWinCondition as checkMinesweeperWin, revealCell, flagCell } from '@/lib/minesweeper'
import { validateRectangles } from '@/lib/shikaku'
import { MinesweeperBoard } from '@/components/games/minesweeper-board'
import { ShikakuBoard } from '@/components/games/shikaku-board'
import { WaterSortBoard } from '@/components/games/watersort-board'
import { KakuroBoard } from '@/components/games/kakuro-board'
import { checkKakuroWin } from '@/lib/kakuro'
import { QueensBoard } from '@/components/games/queens-board'
import { checkQueensWin } from '@/lib/queens'
import { PipesBoard } from '@/components/games/pipes-board'
import { checkPipesWin } from '@/lib/pipes'
import { BinairoBoard } from '@/components/games/binairo-board'
import { checkBinairoWin } from '@/lib/binairo'
import { BridgesBoard } from '@/components/games/bridges-board'
import { checkBridgesWin } from '@/lib/bridges'
import { FutoshikiBoard } from '@/components/games/futoshiki-board'
import { checkFutoshikiWin } from '@/lib/futoshiki'
import { LightUpBoard } from '@/components/solo/light-up-board'
import { checkLightUpWin } from '@/lib/light-up'
import { ShiftMazeBoard } from '@/components/solo/shift-maze-board'
import { checkShiftMazeWin } from '@/lib/shift-maze'
import { TentsAndTreesBoard } from '@/components/solo/tents-and-trees-board'
import { checkTentsWin } from '@/lib/tents-and-trees'
import { FogLabyrinthBoard } from '@/components/solo/fog-labyrinth-board'
import { checkFogLabyrinthWin } from '@/lib/fog-labyrinth'
import { GlyphMatchBoard } from '@/components/games/glyph-match-board'

interface BoardProps {
  initial: Board
  onWin: () => void
}

export const RaceBoard = memo(function RaceBoard({ initial, onWin }: BoardProps) {
  const [key, setKey] = useState(0)
  return <Play key={key} initial={initial} onWin={onWin} reset={() => setKey(k => k + 1)} />
})

function Play({ initial, onWin, reset }: BoardProps & { reset: () => void }) {
  const { locale } = useLanguage()
  const vi = locale === 'vi'
  const [board, setBoard] = useState(() => structuredClone(initial))
  const [frozen, setFrozen] = useState(false)
  const [canUndo, setCanUndo] = useState(false)
  const undo = useRef<() => void>(undefined)
  const history = useRef<Board[]>([])
  const active = useRef(true)
  const onUndoStateChange = useCallback((can: boolean, fn: () => void) => {
    undo.current = fn
    setCanUndo(can)
  }, [])

  useEffect(() => {
    active.current = true
    return () => { active.current = false }
  }, [])
  useEffect(() => {
    if (!frozen) return
    const timer = setTimeout(() => setFrozen(false), 5000)
    return () => clearTimeout(timer)
  }, [frozen])

  const pageUndo = ['shikaku', 'pipes', 'bridges', 'shift-maze'].includes(board.gameType)
  const ownUndo = isGridGame(board.gameType) || ['queens', 'binairo', 'futoshiki', 'light-up', 'tents-and-trees'].includes(board.gameType)
  const resettable = !['minesweeper', 'glyph-match', 'fog-labyrinth'].includes(board.gameType)

  function update(next: Board, won: boolean) {
    if (!active.current) return
    if (pageUndo) {
      history.current.push(board)
      if (history.current.length > 150) history.current.shift()
      setCanUndo(true)
    }
    setBoard(next)
    if (won) onWin()
  }

  function undoLast() {
    if (ownUndo) return undo.current?.()
    const prev = history.current.pop()
    if (prev) setBoard(prev)
    setCanUndo(!!history.current.length)
  }

  function renderBoard() {
    switch (board.gameType) {
      case 'flip':
      case 'fold':
      case 'twiddle':
      case 'grid-shift':
      case 'untangle':
        return <GridPuzzleBoard state={board} disabled={false} onUndoStateChange={onUndoStateChange}
          onStateChange={next => update(next, gridWon(next))} />
      case 'sudoku':
        return <PvpPuzzleBoard puzzle={board.puzzle} board={board.board} onWin={onWin}
          onBoardChange={next => update({ ...board, board: next }, isBoardComplete(next))} />
      case 'minesweeper':
        return <MinesweeperBoard board={board.board} totalMines={board.mines} disabled={frozen}
          onReveal={(r, c) => {
            if (frozen) return
            const { board: next, hitMine } = revealCell(board.board, r, c)
            if (hitMine) {
              next[r][c].isFlagged = true
              setFrozen(true)
            }
            update({ ...board, board: next }, !hitMine && checkMinesweeperWin(next))
          }}
          onFlag={(r, c) => {
            if (!frozen) update({ ...board, board: flagCell(board.board, r, c) }, false)
          }} />
      case 'shikaku':
        return <ShikakuBoard grid={board.grid} rectangles={board.rectangles}
          onRectanglesChange={rectangles => update({ ...board, rectangles }, validateRectangles(board.grid, rectangles))} />
      case 'water-sort':
        return <WaterSortBoard state={board} onStateChange={next => update({ ...board, ...next }, false)}
          onWin={() => { if (active.current) onWin() }} />
      case 'kakuro':
        return <KakuroBoard state={board}
          onStateChange={next => update({ ...board, ...next }, checkKakuroWin(next.grid))} />
      case 'queens':
        return <QueensBoard state={board} onUndoStateChange={onUndoStateChange}
          onStateChange={next => update({ ...board, ...next }, checkQueensWin(next))} />
      case 'pipes':
        return <PipesBoard state={board}
          onStateChange={next => update({ ...board, ...next }, checkPipesWin(next))} />
      case 'binairo':
        return <BinairoBoard state={board} onUndoStateChange={onUndoStateChange}
          onStateChange={next => update({ ...board, ...next }, checkBinairoWin(next))} />
      case 'bridges':
        return <BridgesBoard state={board}
          onStateChange={next => update({ ...board, ...next }, checkBridgesWin(next))} />
      case 'futoshiki':
        return <FutoshikiBoard state={board} onUndoStateChange={onUndoStateChange}
          onStateChange={next => update({ ...board, ...next }, checkFutoshikiWin(next))} />
      case 'light-up':
        return <LightUpBoard state={board} onUndoStateChange={onUndoStateChange}
          onStateChange={next => update({ ...board, ...next }, checkLightUpWin(next))} />
      case 'shift-maze':
        return <ShiftMazeBoard state={board}
          onStateChange={next => update({ ...board, ...next }, checkShiftMazeWin(next))} />
      case 'tents-and-trees':
        return <TentsAndTreesBoard state={board} onUndoStateChange={onUndoStateChange}
          onStateChange={next => update({ ...board, ...next }, checkTentsWin(next))} />
      case 'fog-labyrinth':
        return <FogLabyrinthBoard state={board}
          onStateChange={next => update({ ...board, ...next }, checkFogLabyrinthWin(next))} />
      case 'glyph-match':
        return <GlyphMatchBoard state={board}
          onStateChange={next => update({ ...board, ...next }, checkGlyphMatchWin(next))} />
    }
  }

  return <div className="race-surface" data-game={board.gameType}>
    <div className="race-scroll"><div className="race-puzzle">{renderBoard()}</div></div>
    {frozen && <div role="alert" className="absolute inset-0 grid place-items-center bg-sky-500/15">
      <strong className="rounded-xl bg-card px-4 py-3 shadow">{vi ? 'Trúng mìn · Tạm khóa 5 giây' : 'Mine hit · Frozen for 5 seconds'}</strong>
    </div>}
    {resettable && <div className="mt-3 flex justify-center gap-3">
      {(ownUndo || pageUndo) && <button className="bot-btn" disabled={!canUndo} onClick={undoLast}>
        <Undo2 size={16}/>{vi ? 'Hoàn tác' : 'Undo'}
      </button>}
      <button className="bot-btn" onClick={reset}><RotateCcw size={16}/>{vi ? 'Đặt lại bàn' : 'Reset board'}</button>
    </div>}
  </div>
}
