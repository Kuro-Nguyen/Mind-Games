'use client'

import { use, useEffect } from 'react'
import { useAuth } from '@/components/auth-provider'
import { Scoreboard } from '@/components/pvp/scoreboard'
import { PvpPuzzleBoard } from '@/components/pvp/puzzle-board'
import { GameOverOverlay } from '@/components/pvp/game-over-overlay'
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

interface PvPPageProps {
  params: Promise<{ matchId: string }>
}

export default function PvPPage({ params }: PvPPageProps) {
  const { matchId } = use(params)
  const { user } = useAuth()
  
  const {
    isLoading,
    error,
    gameState,
    updateState,
    opponent,
    myDisplayName,
    secondsLeft,
    
    matchResult,
    roundResult,
    roundScores,
    countdown,
    opponentStatus,
    
    submitWin,
    toggleNextRoundReady,
    toggleRematch,
  } = useGameEngine<any>({ mode: 'pvp', gameType: 'mixed', matchId })

  if (isLoading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-background text-foreground">
        <p className="animate-pulse text-muted-foreground">Loading match state...</p>
      </main>
    )
  }

  if (error || !gameState) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-background text-foreground">
        <p className="text-destructive mb-4">{error || 'Failed to load game state.'}</p>
        <a href="/" className="text-muted-foreground hover:text-foreground hover:underline">Return Home</a>
      </main>
    )
  }

  const timeElapsed = (gameState.timeLimit || 600) - secondsLeft
  const disabled = matchResult !== null || roundResult !== null || secondsLeft <= 0 || countdown !== null

  const myScore = roundScores?.scores?.[user?.uid || ''] || 0
  const opponentScore = roundScores?.scores?.[opponent?.userId || ''] || 0
  const format = roundScores?.format || 1
  const currentRound = roundScores?.currentRound || 1
  
  const myReadyForNext = roundScores?.readyForNext?.[user?.uid || ''] || false
  const myRematch = roundScores?.rematch?.[user?.uid || ''] || false

  let boardComponent = null
  const isSudoku = gameState.gameType === 'sudoku' || !gameState.gameType
  if (isSudoku) {
    const currentBoard = gameState.board || gameState.puzzle
    boardComponent = (
      <PvpPuzzleBoard 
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
    )
  } else if (gameState.gameType === 'minesweeper') {
    boardComponent = (
      <div className="flex flex-col items-center gap-6">
        <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-muted-foreground">
          <span className="size-1.5 rounded-full bg-foreground" />
          Minesweeper · Blind Race
        </div>
        <MinesweeperBoard
          board={gameState.board}
          totalMines={gameState.mines}
          disabled={disabled}
          onReveal={(r, c) => {
            if (disabled) return
            const { board: newBoard, hitMine } = revealCell(gameState.board, r, c)
            updateState({ ...gameState, board: newBoard })
            if (hitMine) {
              // Mine hit
            } else if (checkMinesweeperWin(newBoard)) {
              submitWin()
            }
          }}
          onFlag={(r, c) => {
            if (disabled) return
            const newBoard = flagCell(gameState.board, r, c)
            updateState({ ...gameState, board: newBoard })
          }}
        />
      </div>
    )
  } else if (gameState.gameType === 'shikaku') {
    boardComponent = (
      <div className="flex flex-col items-center gap-6">
        <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-muted-foreground">
          <span className="size-1.5 rounded-full bg-foreground" />
          Shikaku · Blind Race
        </div>
        <ShikakuBoard
          grid={gameState.grid}
          rectangles={gameState.rectangles || []}
          disabled={disabled}
          onRectanglesChange={(newRects) => {
             if (disabled) return
             updateState({ ...gameState, rectangles: newRects })
             if (validateRectangles(gameState.grid, newRects)) {
               submitWin()
             }
          }}
        />
      </div>
    )
  } else if (gameState.gameType === 'water-sort') {
    boardComponent = (
      <div className="flex flex-col items-center gap-6">
        <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-muted-foreground">
          <span className="size-1.5 rounded-full bg-foreground" />
          Water Sort · Blind Race
        </div>
        <WaterSortBoard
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
  } else if (gameState.gameType === 'kakuro') {
    boardComponent = (
      <div className="flex flex-col items-center gap-6">
        <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-muted-foreground">
          <span className="size-1.5 rounded-full bg-foreground" />
          Kakuro · Blind Race
        </div>
        <KakuroBoard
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
      </div>
    )
  } else if (gameState.gameType === 'queens') {
    boardComponent = (
      <div className="flex flex-col items-center gap-6">
        <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-muted-foreground">
          <span className="size-1.5 rounded-full bg-foreground" />
          Queens · Blind Race
        </div>
        <QueensBoard
          state={gameState}
          disabled={disabled}
          onStateChange={(newState) => {
            if (disabled) return
            updateState(newState)
            if (checkQueensWin(newState)) {
              submitWin()
            }
          }}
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
          state={safeState}
          disabled={disabled}
          onStateChange={(newState) => {
            if (disabled) return
            updateState(newState)
            if (checkPipesWin(newState)) {
              submitWin()
            }
          }}
        />
      </div>
    )
  } else if (gameState.gameType === 'binairo') {
    boardComponent = (
      <div className="flex flex-col items-center gap-6">
        <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-muted-foreground">
          <span className="size-1.5 rounded-full bg-foreground" />
          Binairo · Blind Race
        </div>
        <BinairoBoard
          state={gameState}
          disabled={disabled}
          onStateChange={(newState) => {
            if (disabled) return
            updateState(newState)
            if (checkBinairoWin(newState)) {
              submitWin()
            }
          }}
        />
      </div>
    )
  } else if (gameState.gameType === 'bridges') {
    boardComponent = (
      <div className="flex flex-col items-center gap-6">
        <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-muted-foreground">
          <span className="size-1.5 rounded-full bg-foreground" />
          Bridges · Blind Race
        </div>
        <BridgesBoard
          state={gameState}
          disabled={disabled}
          onStateChange={(newState) => {
            if (disabled) return
            updateState(newState)
            if (checkBridgesWin(newState)) {
              submitWin()
            }
          }}
        />
      </div>
    )
  } else if (gameState.gameType === 'futoshiki') {
    boardComponent = (
      <div className="flex flex-col items-center gap-6">
        <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-muted-foreground">
          <span className="size-1.5 rounded-full bg-foreground" />
          Futoshiki · Blind Race
        </div>
        <FutoshikiBoard
          state={gameState}
          disabled={disabled}
          onStateChange={(newState) => {
            if (disabled) return
            updateState(newState)
            if (checkFutoshikiWin(newState)) {
              submitWin()
            }
          }}
        />
      </div>
    )
  } else if (gameState.gameType === 'lits') {
    boardComponent = (
      <div className="flex flex-col items-center gap-6">
        <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-muted-foreground">
          <span className="size-1.5 rounded-full bg-foreground" />
          LITS · Blind Race
        </div>
        <LITSBoard
          state={gameState}
          disabled={disabled}
          onStateChange={(newState) => {
            if (disabled) return
            updateState(newState)
            if (checkLITSWin(newState)) {
              submitWin()
            }
          }}
        />
      </div>
    )
  } else if (gameState.gameType === 'light-up') {
    boardComponent = (
      <div className="flex flex-col items-center gap-6">
        <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-muted-foreground">
          <span className="size-1.5 rounded-full bg-foreground" />
          Light Up · Blind Race
        </div>
        <LightUpBoard
          state={gameState}
          disabled={disabled}
          onStateChange={(newState) => {
            if (disabled) return
            updateState(newState)
            if (checkLightUpWin(newState)) {
              submitWin()
            }
          }}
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
          state={gameState}
          disabled={disabled}
          onStateChange={(newState) => {
            if (disabled) return
            updateState(newState)
            if (checkShiftMazeWin(newState)) {
              submitWin()
            }
          }}
        />
      </div>
    )
  } else if (gameState.gameType === 'tents-and-trees') {
    boardComponent = (
      <div className="flex flex-col items-center gap-6">
        <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-muted-foreground">
          <span className="size-1.5 rounded-full bg-foreground" />
          Tents and Trees · Blind Race
        </div>
        <TentsAndTreesBoard
          state={gameState}
          disabled={disabled}
          onStateChange={(newState) => {
            if (disabled) return
            updateState(newState)
            if (checkTentsWin(newState)) {
              submitWin()
            }
          }}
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

      <main className="flex flex-1 items-center justify-center px-4 py-10 sm:py-14 relative">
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
    </div>
  )
}
