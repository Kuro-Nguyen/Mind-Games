'use client'

import { use, useCallback, useEffect, useRef, useState } from 'react'
import { useAuth } from '@/components/auth-provider'
import { Scoreboard } from '@/components/pvp/scoreboard'
import { PvpPuzzleBoard } from '@/components/pvp/puzzle-board'
import { GameOverOverlay } from '@/components/pvp/game-over-overlay'
import { ConnectionError } from '@/components/connection-error'
import { useLanguage } from '@/components/language-provider'
import { useGameEngine } from '@/hooks/useGameEngine'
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
import { GridPuzzleBoard } from '@/components/games/grid-puzzle-board'
import { GAMES } from '@/lib/games'
import { isGridGame, gridWon } from '@/lib/grid-puzzles'
import { GlyphMatchBoard } from '@/components/games/glyph-match-board'
import { PvpChat } from '@/components/pvp/pvp-chat'

// ── Inline SVG icons ─────────────────────────────────────────────────────────

function IconUndo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path d="M3 7h10a5 5 0 0 1 0 10H8" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M3 7l4-4M3 7l4 4" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function IconRotateCcw({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path d="M3 12a9 9 0 1 0 2.5-6.3L3 8" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M3 3v5h5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

// ── Shared Undo / Reset control bar ──────────────────────────────────────────
// Excluded games: Minesweeper (every click is final) and Fog Labyrinth (by design).
// Games with a built-in Undo button (Sudoku, WaterSort, Kakuro) receive showUndo=false
// so only the Reset button appears alongside their existing Undo UI.

interface PvpControlsProps {
  canUndo: boolean
  onUndo: () => void
  onReset: () => void
  disabled: boolean
  /** Pass false for games that already render their own Undo button internally */
  showUndo?: boolean
}

function PvpControls({ canUndo, onUndo, onReset, disabled, showUndo = true }: PvpControlsProps) {
  const btnBase =
    'flex items-center gap-1.5 rounded-lg border border-border bg-card/30 px-4 py-2 text-sm font-medium text-muted-foreground transition-all hover:border-border hover:bg-secondary hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40'
  return (
    <div className="flex justify-center gap-2 mt-1">
      {showUndo && (
        <button type="button" onClick={onUndo} disabled={disabled || !canUndo} className={btnBase}>
          <IconUndo className="h-4 w-4" />
          Undo
        </button>
      )}
      <button type="button" onClick={onReset} disabled={disabled} className={btnBase}>
        <IconRotateCcw className="h-4 w-4" />
        Reset
      </button>
    </div>
  )
}

interface PvPPageProps {
  params: Promise<{ matchId: string }>
}

export default function PvPPage({ params }: PvPPageProps) {
  const { matchId } = use(params)
  const { user } = useAuth()
  const vi = useLanguage().locale === 'vi'
  
  const {
    isLoading,
    error,
    gameState,
    updateState,
    opponent,
    myDisplayName,
    secondsLeft,
    connected,
    elapsed: timeElapsed,
    reconnectSeconds,
    flagMistake,
    
    matchResult,
    roundResult,
    roundScores,
    countdown,
    opponentStatus,
    
    submitWin,
    toggleNextRoundReady,
    toggleRematch,
    setMyEvent,
    opponentEvent,
  } = useGameEngine<any>({ mode: 'pvp', gameType: 'mixed', matchId })

  const [toastMessage, setToastMessage] = useState<{ type: 'error' | 'success', text: string } | null>(null)
  const [frozenTime, setFrozenTime] = useState(0)

  // ── Undo / Reset state ───────────────────────────────────────────────
  // Original puzzle state captured once per game/round for Reset.
  const initialStateRef = useRef<any>(null)
  const initialStateCaptured = useRef(false)
  // Page-level move history for games without self-managed undo (Shikaku, Bridges).
  const [moveHistory, setMoveHistory] = useState<any[]>([])
  // Incremented to remount board components on Reset, flushing their internal history.
  const [boardKey, setBoardKey] = useState(0)
  // Undo state surfaced by boards that expose onUndoStateChange (Binairo, Queens,
  // Futoshiki, LightUp, TentsAndTrees).
  const [pvpCanUndo, setPvpCanUndo] = useState(false)
  const pvpUndoFnRef = useRef<(() => void) | null>(null)
  // Detects when a new round begins (roundResult: non-null → null).
  const prevRoundResultRef = useRef<typeof roundResult>(null)

  useEffect(() => {
    if (opponentEvent === 'mine_hit') {
      setToastMessage({ type: 'error', text: 'Your opponent hit a mine!' })
      const t = setTimeout(() => setToastMessage(null), 3000)
      return () => clearTimeout(t)
    }
  }, [opponentEvent])

  useEffect(() => {
    if (frozenTime > 0) {
      const t = setInterval(() => setFrozenTime(f => f - 1), 1000)
      return () => clearInterval(t)
    } else if (frozenTime === 0) {
      setMyEvent(null)
    }
  }, [frozenTime, setMyEvent])

  // Capture the initial puzzle state exactly once per game / round.
  // Only capture when moveHistory is empty (board untouched) to avoid
  // accidentally snapshotting a state that was already mutated by the user.
  useEffect(() => {
    if (gameState && !initialStateCaptured.current && moveHistory.length === 0) {
      initialStateRef.current = structuredClone(gameState)
      initialStateCaptured.current = true
    }
  }, [gameState, moveHistory.length])

  // When a new round starts (roundResult flips non-null → null), wipe all undo state
  // and immediately re-snapshot the current (pristine) gameState as the new initial state.
  useEffect(() => {
    if (prevRoundResultRef.current !== null && roundResult === null) {
      // Capture the pristine seed BEFORE anything mutates it.
      if (gameState) {
        initialStateRef.current = structuredClone(gameState)
        initialStateCaptured.current = true
      } else {
        initialStateCaptured.current = false
      }
      setMoveHistory([])
      setBoardKey(k => k + 1)
      setPvpCanUndo(false)
      pvpUndoFnRef.current = null
    }
    prevRoundResultRef.current = roundResult
  }, [roundResult, gameState])

  // Page-level Undo — only for Shikaku and Bridges (no self-managed undo).
  const handlePageUndo = useCallback(() => {
    if (moveHistory.length === 0) return
    const prev = moveHistory[moveHistory.length - 1]
    setMoveHistory(h => h.slice(0, -1))
    updateState(prev)
  }, [moveHistory, updateState])

  // Reset board to the initial puzzle state and remount to flush internal history.
  const handleReset = useCallback(() => {
    if (!initialStateRef.current) return
    flagMistake()
    updateState(structuredClone(initialStateRef.current))
    setMoveHistory([])
    setBoardKey(k => k + 1)
  }, [updateState, flagMistake])

  // Callback for boards that expose onUndoStateChange.
  const handleUndoStateChange = useCallback((canUndo: boolean, doUndo: () => void) => {
    setPvpCanUndo(canUndo)
    pvpUndoFnRef.current = doUndo
  }, [])

  if (isLoading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-background text-foreground">
        <p className="animate-pulse text-muted-foreground">Loading match state...</p>
      </main>
    )
  }

  if (error || !gameState) return <ConnectionError message={error || 'Failed to load game state.'} guest={!user} />

  const disabled = !connected || matchResult !== null || roundResult !== null || secondsLeft <= 0 || countdown !== null

  const myScore = roundScores?.scores?.[user?.uid || ''] || 0
  const opponentScore = roundScores?.scores?.[opponent?.userId || ''] || 0
  const format = roundScores?.format || 1
  const currentRound = roundScores?.currentRound || 1
  
  const myReadyForNext = roundScores?.readyForNext?.[user?.uid || ''] || false
  const myRematch = roundScores?.rematch?.[user?.uid || ''] || false

  let boardComponent = null

  // ── Sudoku ───────────────────────────────────────────────────────────
  // PvpPuzzleBoard already renders its own Undo button; showUndo=false here.
  const isSudoku = gameState.gameType === 'sudoku' || !gameState.gameType
  if (isSudoku) {
    const currentBoard = gameState.board || gameState.puzzle
    boardComponent = (
      <div className="flex flex-col items-center gap-2">
        <PvpPuzzleBoard
          onUndo={flagMistake}
          key={boardKey}
          puzzle={gameState.puzzle}
          board={currentBoard}
          onBoardChange={(newBoard) => {
            if (disabled) return
            updateState({ ...gameState, board: newBoard })
            if (isBoardComplete(newBoard)) submitWin()
          }}
          onWin={submitWin}
          disabled={disabled}
        />
        <PvpControls
          canUndo={false}
          showUndo={false}
          onUndo={() => {}}
          onReset={handleReset}
          disabled={disabled}
        />
      </div>
    )
  // ── Minesweeper ──────────────────────────────────────────────────
  // Excluded from Undo/Reset — every click (reveal or flag) is final.
  } else if (gameState.gameType === 'minesweeper') {
    boardComponent = (
      <div className="flex flex-col items-center gap-6">
        <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-muted-foreground">
          <span className="size-1.5 rounded-full bg-foreground" />
          Minesweeper · Blind Race
        </div>
        <div className="relative">
          <MinesweeperBoard
            board={gameState.board}
            totalMines={gameState.mines}
            disabled={disabled || frozenTime > 0}
            onReveal={(r, c) => {
              if (disabled || frozenTime > 0) return
              const { board: newBoard, hitMine } = revealCell(gameState.board, r, c)
              if (hitMine) {
                // Mine hit penalty
                newBoard[r][c].isFlagged = true
                setFrozenTime(5)
                flagMistake()
                setMyEvent('mine_hit')
                updateState({ ...gameState, board: newBoard })
              } else {
                updateState({ ...gameState, board: newBoard })
                if (checkMinesweeperWin(newBoard)) {
                  submitWin()
                }
              }
            }}
            onFlag={(r, c) => {
              if (disabled || frozenTime > 0) return
              const newBoard = flagCell(gameState.board, r, c)
              updateState({ ...gameState, board: newBoard })
            }}
          />
          {frozenTime > 0 && (
            <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-blue-500/20 backdrop-blur-sm rounded-lg pointer-events-none">
              <span className="text-6xl font-black text-blue-500 drop-shadow-md animate-pulse">{frozenTime}</span>
              <span className="text-sm font-bold text-blue-500 mt-2 uppercase tracking-widest drop-shadow">Frozen</span>
            </div>
          )}
        </div>
      </div>
    )
  // ── Shikaku ──────────────────────────────────────────────────────────
  // Page-level history: push full state before each rectangle change.
  } else if (gameState.gameType === 'shikaku') {
    boardComponent = (
      <div className="flex flex-col items-center gap-6 w-full max-w-full">
        <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-muted-foreground">
          <span className="size-1.5 rounded-full bg-foreground" />
          Shikaku · Blind Race
        </div>
        <div className="w-full max-w-[100vw] overflow-x-auto flex justify-start sm:justify-center px-4 pb-4 hide-scrollbar">
          <ShikakuBoard
            key={boardKey}
            grid={gameState.grid}
            rectangles={gameState.rectangles || []}
            disabled={disabled}
            onRectanglesChange={(newRects) => {
              if (disabled) return
              setMoveHistory(h => [...h, structuredClone(gameState)])
              updateState({ ...gameState, rectangles: newRects })
              if (validateRectangles(gameState.grid, newRects)) {
                submitWin()
              }
            }}
          />
        </div>
        <PvpControls
          canUndo={moveHistory.length > 0}
          onUndo={handlePageUndo}
          onReset={handleReset}
          disabled={disabled}
        />
      </div>
    )
  // ── Water Sort ─────────────────────────────────────────────────────
  // WaterSortBoard has a built-in Undo button; showUndo=false here.
  } else if (gameState.gameType === 'water-sort') {
    boardComponent = (
      <div className="flex flex-col items-center gap-6">
        <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-muted-foreground">
          <span className="size-1.5 rounded-full bg-foreground" />
          Water Sort · Blind Race
        </div>
        <WaterSortBoard
          key={boardKey}
          state={gameState}
          disabled={disabled}
          onStateChange={(newState) => {
            if (disabled) return
            updateState(newState)
          }}
          onWin={submitWin}
        />
        <PvpControls
          canUndo={false}
          showUndo={false}
          onUndo={() => {}}
          onReset={handleReset}
          disabled={disabled}
        />
      </div>
    )
  // ── Kakuro ───────────────────────────────────────────────────────────
  // KakuroBoard has a built-in Undo button; showUndo=false here.
  } else if (gameState.gameType === 'kakuro') {
    boardComponent = (
      <div className="flex flex-col items-center gap-6">
        <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-muted-foreground">
          <span className="size-1.5 rounded-full bg-foreground" />
          Kakuro · Blind Race
        </div>
        <KakuroBoard
          onUndo={flagMistake}
          key={boardKey}
          state={gameState}
          disabled={disabled}
          onStateChange={(newState) => {
            if (disabled) return
            updateState(newState)
            if (checkKakuroWin(newState.grid)) {
              submitWin()
            }
          }}
        />
        <PvpControls
          canUndo={false}
          showUndo={false}
          onUndo={() => {}}
          onReset={handleReset}
          disabled={disabled}
        />
      </div>
    )
  // ── Queens ──────────────────────────────────────────────────────────
  // Uses onUndoStateChange to surface the board's internal useGameHistory state.
  } else if (gameState.gameType === 'queens') {
    boardComponent = (
      <div className="flex flex-col items-center gap-6">
        <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-muted-foreground">
          <span className="size-1.5 rounded-full bg-foreground" />
          Queens · Blind Race
        </div>
        <QueensBoard
          key={boardKey}
          state={gameState}
          disabled={disabled}
          onStateChange={(newState) => {
            if (disabled) return
            updateState(newState)
            if (checkQueensWin(newState)) {
              submitWin()
            }
          }}
          onUndoStateChange={handleUndoStateChange}
        />
        <PvpControls
          canUndo={pvpCanUndo}
          onUndo={() => { flagMistake(); pvpUndoFnRef.current?.() }}
          onReset={handleReset}
          disabled={disabled}
        />
      </div>
    )
  } else if (gameState.gameType === 'pipes') {
    // Backward compatibility for old Pipes state
    let safeState = gameState
    if (safeState.grid?.[0]?.[0] && 'top' in safeState.grid[0][0]) {
      safeState = {
        ...safeState,
        grid: safeState.grid.map((row: any[], r: number) => row.map((cell: any, c: number) => ({
          id: `${r}-${c}`,
          baseTop: cell.top,
          baseRight: cell.right,
          baseBottom: cell.bottom,
          baseLeft: cell.left,
          rotation: 0
        })))
      }
    }

    boardComponent = (
      <div className="flex flex-col items-center gap-6">
        <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-muted-foreground">
          <span className="size-1.5 rounded-full bg-foreground" />
          Pipes · Blind Race
        </div>
        <PipesBoard
          key={boardKey}
          state={safeState}
          disabled={disabled}
          onStateChange={(newState) => {
            if (disabled) return
            setMoveHistory(h => [...h, structuredClone(gameState)])
            updateState(newState)
            if (checkPipesWin(newState)) {
              submitWin()
            }
          }}
        />
        <PvpControls
          canUndo={moveHistory.length > 0}
          onUndo={handlePageUndo}
          onReset={handleReset}
          disabled={disabled}
        />
      </div>
    )
  // ── Binairo ──────────────────────────────────────────────────────────
  // Uses onUndoStateChange to surface the board's internal useGameHistory state.
  } else if (gameState.gameType === 'binairo') {
    boardComponent = (
      <div className="flex flex-col items-center gap-6">
        <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-muted-foreground">
          <span className="size-1.5 rounded-full bg-foreground" />
          Binairo · Blind Race
        </div>
        <BinairoBoard
          key={boardKey}
          state={gameState}
          disabled={disabled}
          onStateChange={(newState) => {
            if (disabled) return
            updateState(newState)
            if (checkBinairoWin(newState)) {
              submitWin()
            }
          }}
          onUndoStateChange={handleUndoStateChange}
        />
        <PvpControls
          canUndo={pvpCanUndo}
          onUndo={() => { flagMistake(); pvpUndoFnRef.current?.() }}
          onReset={handleReset}
          disabled={disabled}
        />
      </div>
    )
  // ── Bridges ─────────────────────────────────────────────────────────
  // Page-level history: push full state before each connection change.
  } else if (gameState.gameType === 'bridges') {
    boardComponent = (
      <div className="flex flex-col items-center gap-6 w-full max-w-full">
        <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-muted-foreground">
          <span className="size-1.5 rounded-full bg-foreground" />
          Bridges · Blind Race
        </div>
        <div className="w-full max-w-[100vw] overflow-x-auto flex justify-start sm:justify-center px-4 pb-4 hide-scrollbar">
          <BridgesBoard
            key={boardKey}
            state={gameState}
            disabled={disabled}
            onStateChange={(newState) => {
              if (disabled) return
              setMoveHistory(h => [...h, structuredClone(gameState)])
              updateState(newState)
              if (checkBridgesWin(newState)) {
                submitWin()
              }
            }}
          />
        </div>
        <PvpControls
          canUndo={moveHistory.length > 0}
          onUndo={handlePageUndo}
          onReset={handleReset}
          disabled={disabled}
        />
      </div>
    )
  // ── Futoshiki ────────────────────────────────────────────────────────
  // Excluded from Undo/Reset controls — Futoshiki manages its own history
  // internally via useGameHistory and does not need external Reset either.
  } else if (gameState.gameType === 'futoshiki') {
    boardComponent = (
      <div className="flex flex-col items-center gap-6 w-full max-w-full">
        <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-muted-foreground">
          <span className="size-1.5 rounded-full bg-foreground" />
          Futoshiki · Blind Race
        </div>
        <div className="w-full max-w-[100vw] overflow-x-auto flex justify-start sm:justify-center px-4 pb-4 hide-scrollbar">
          <FutoshikiBoard
            key={boardKey}
            state={gameState}
            disabled={disabled}
            onStateChange={(newState) => {
              if (disabled) return
              updateState(newState)
              if (checkFutoshikiWin(newState)) {
                submitWin()
              }
            }}
            onUndoStateChange={handleUndoStateChange}
          />
        </div>
      </div>
    )

  // ── Light Up ────────────────────────────────────────────────────────
  // Uses onUndoStateChange to surface the board's internal useGameHistory state.
  } else if (gameState.gameType === 'light-up') {
    boardComponent = (
      <div className="flex flex-col items-center gap-6">
        <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-muted-foreground">
          <span className="size-1.5 rounded-full bg-foreground" />
          Light Up · Blind Race
        </div>
        <LightUpBoard
          key={boardKey}
          state={gameState}
          disabled={disabled}
          onStateChange={(newState) => {
            if (disabled) return
            updateState(newState)
            if (checkLightUpWin(newState)) {
              submitWin()
            }
          }}
          onUndoStateChange={handleUndoStateChange}
        />
        <PvpControls
          canUndo={pvpCanUndo}
          onUndo={() => { flagMistake(); pvpUndoFnRef.current?.() }}
          onReset={handleReset}
          disabled={disabled}
        />
      </div>
    )
  } else if (gameState.gameType === 'shift-maze') {
    boardComponent = (
      <div className="flex flex-col items-center gap-6">
        <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-muted-foreground">
          <span className="size-1.5 rounded-full bg-foreground" />
          Shift Maze · Blind Race
        </div>
        <ShiftMazeBoard
          key={boardKey}
          state={gameState}
          disabled={disabled}
          onStateChange={(newState) => {
            if (disabled) return
            setMoveHistory(h => [...h, structuredClone(gameState)])
            updateState(newState)
            if (checkShiftMazeWin(newState)) {
              submitWin()
            }
          }}
        />
        <PvpControls
          canUndo={moveHistory.length > 0}
          onUndo={handlePageUndo}
          onReset={handleReset}
          disabled={disabled}
        />
      </div>
    )

  // ── Tents and Trees ──────────────────────────────────────────────────
  // Uses onUndoStateChange to surface the board's internal useGameHistory state.
  } else if (gameState.gameType === 'tents-and-trees') {
    boardComponent = (
      <div className="flex flex-col items-center gap-6">
        <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-muted-foreground">
          <span className="size-1.5 rounded-full bg-foreground" />
          Tents and Trees · Blind Race
        </div>
        <TentsAndTreesBoard
          key={boardKey}
          state={gameState}
          disabled={disabled}
          onStateChange={(newState) => {
            if (disabled) return
            updateState(newState)
            if (checkTentsWin(newState)) {
              submitWin()
            }
          }}
          onUndoStateChange={handleUndoStateChange}
        />
        <PvpControls
          canUndo={pvpCanUndo}
          onUndo={() => { flagMistake(); pvpUndoFnRef.current?.() }}
          onReset={handleReset}
          disabled={disabled}
        />
      </div>
    )
  } else if (gameState.gameType === 'fog-labyrinth') {
    boardComponent = (
      <div className="flex flex-col items-center gap-6 w-full max-w-4xl mx-auto">
        <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-muted-foreground">
          <span className="size-1.5 rounded-full bg-foreground" />
          Fog Labyrinth · Blind Race
        </div>
        <FogLabyrinthBoard
          state={gameState}
          disabled={disabled}
          onStateChange={(newState) => {
            if (disabled) return
            updateState(newState)
            if (checkFogLabyrinthWin(newState)) {
              submitWin()
            }
          }}
        />
      </div>
    )
  // ── Glyph Match ──────────────────────────────────────────────────────────
  // Excluded from Undo/Reset — every flip is final (strict Race Mode rules).
  } else if (gameState.gameType === 'glyph-match') {
    boardComponent = (
      <div className="flex flex-col items-center gap-6 w-full max-w-2xl mx-auto">
        <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-muted-foreground">
          <span className="size-1.5 rounded-full bg-foreground" />
          Glyph Match · Blind Race
        </div>
        <GlyphMatchBoard
          key={boardKey}
          state={gameState}
          disabled={disabled}
          onStateChange={(newState) => {
            if (disabled) return
            updateState(newState)
          }}
          onWin={submitWin}
        />
      </div>
    )
  } else if (isGridGame(gameState.gameType)) {
    boardComponent = (
      <div className="flex w-full flex-col items-center gap-4 px-3">
        <h2 className="text-sm font-semibold tracking-wide">
          {GAMES.find(game => game.id === gameState.gameType)?.title} · Blind Race
        </h2>
        <GridPuzzleBoard
          key={`${currentRound}-${boardKey}`}
          state={gameState}
          disabled={disabled}
          onUndoStateChange={handleUndoStateChange}
          onStateChange={next => {
            if (disabled) return
            updateState(next)
            if (gridWon(next)) void submitWin()
          }}
        />
        <PvpControls canUndo={pvpCanUndo} onUndo={() => { flagMistake(); pvpUndoFnRef.current?.() }}
          onReset={handleReset} disabled={disabled} />
      </div>
    )
  }

  let countdownOverlay = null
  if (countdown !== null) {
    countdownOverlay = (
      <div className="fixed inset-0 z-40 flex items-center justify-center bg-background/50 backdrop-blur-sm pointer-events-none">
        <div className="text-9xl font-black text-foreground animate-ping drop-shadow-md">
          {countdown}
        </div>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground relative">
      <Scoreboard 
        matchId={matchId}
        myDisplayName={myDisplayName}
        myAvatarInitial={myDisplayName[0]?.toUpperCase() || 'P'}
        myPhotoURL={user?.photoURL || undefined}
        myScore={myScore}
        opponent={opponent}
        opponentScore={opponentScore}
        secondsLeft={secondsLeft}
        opponentStatus={opponentStatus}
        currentRound={currentRound}
        format={format}
        isUnlimited={gameState?.timeLimit === 0}
      />

      {!matchResult && (!connected || reconnectSeconds !== null) && (
        <div className="fixed inset-x-4 top-4 z-[80] mx-auto flex w-fit max-w-[92vw] items-center gap-3 rounded-2xl border border-amber-500/40 bg-card px-4 py-3 text-sm shadow-lg">
          <span className="size-2 shrink-0 rounded-full bg-amber-500 motion-safe:animate-pulse" />
          <span role="status">{!connected
            ? (vi ? 'Đang kết nối lại · Đồng hồ vẫn chạy' : 'Reconnecting · The clock is still running')
            : (vi ? 'Chờ đối thủ kết nối lại' : 'Waiting for opponent to reconnect')}</span>
          {connected && <strong className="tabular-nums">{reconnectSeconds}s</strong>}
        </div>
      )}

      <main data-finished={!!(roundResult || matchResult)} inert={!connected || !!(roundResult || matchResult)} className="flex flex-1 flex-col items-center justify-start sm:justify-center w-full max-w-[100vw] overflow-x-hidden py-10 sm:py-14 relative">
        {boardComponent}
        {countdownOverlay}
      </main>

      <footer className="border-t border-border px-4 py-4 sm:px-6">
        <div className="mx-auto flex max-w-6xl items-center justify-between text-xs text-muted-foreground">
          <span className="font-mono">Mind Games — PvP Arena</span>
          <span className="font-mono">Blind Race · Room {matchId}</span>
        </div>
      </footer>

      {(matchResult || roundResult) && (
        <GameOverOverlay 
           matchResult={matchResult} 
           roundResult={roundResult} 
           timeElapsed={timeElapsed} 
           myReadyForNext={myReadyForNext}
           myRematch={myRematch}
           onNextRoundReady={toggleNextRoundReady}
           onRematch={toggleRematch}
        />
      )}

      {/* Global Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-24 right-4 z-50 animate-in slide-in-from-bottom-5 fade-in duration-300">
          <div className={`flex items-center gap-3 rounded-lg px-4 py-3 shadow-lg ${
            toastMessage.type === 'error' ? 'bg-destructive text-destructive-foreground' : 'bg-green-600 text-white'
          }`}>
            <p className="text-sm font-medium">{toastMessage.text}</p>
          </div>
        </div>
      )}

      <PvpChat matchId={matchId} />
    </div>
  )
}
