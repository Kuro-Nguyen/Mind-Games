'use client'

import { Swords } from 'lucide-react'
import { GameTimer } from './game-timer'
import { OpponentStatus } from './opponent-status'
import { PlayerCard } from './player-card'
import type { OpponentInfo } from '@/hooks/useGameEngine'
import type { OpponentStatus as OpponentStatusType } from '@/hooks/useGameEngine'

interface ScoreboardProps {
  matchId?: string
  myDisplayName: string
  myAvatarInitial: string
  myScore: number
  opponent: OpponentInfo | null
  opponentScore: number
  secondsLeft: number
  opponentStatus: OpponentStatusType
  currentRound: number
  format: number
  isUnlimited?: boolean
}

export function Scoreboard({
  matchId,
  myDisplayName,
  myAvatarInitial,
  myScore,
  opponent,
  opponentScore,
  secondsLeft,
  opponentStatus,
  currentRound,
  format,
  isUnlimited,
}: ScoreboardProps) {
  return (
    <header className="border-b border-border bg-card/40 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-start justify-between gap-4 px-4 py-3 sm:px-6">
        {/* Player 1 — You */}
        <div className="flex-1">
          <PlayerCard
            name={myDisplayName}
            subtitle="You"
            avatarInitial={myAvatarInitial}
            wins={myScore}
            align="left"
            isYou
          />
        </div>

        {/* Center — versus + timer */}
        <div className="flex flex-col items-center gap-2">
          <div className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.2em] text-muted-foreground">
            <Swords className="size-3.5 text-foreground" />
            PvP · BO{format} · Round {currentRound + 1}
          </div>
          <GameTimer seconds={secondsLeft} isUnlimited={isUnlimited} />
          {matchId && (
            <span className="font-mono text-[10px] text-muted-foreground/50">
              {matchId.slice(0, 8).toUpperCase()}
            </span>
          )}
        </div>

        {/* Player 2 — Opponent */}
        <div className="flex flex-1 flex-col items-end">
          <PlayerCard
            name={opponent?.displayName ?? '—'}
            subtitle="Opponent"
            avatarInitial={opponent?.avatarInitial ?? '?'}
            wins={opponentScore}
            align="right"
          />
          <OpponentStatus status={opponentStatus} />
        </div>
      </div>
    </header>
  )
}
