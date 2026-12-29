'use client'

import { Swords } from 'lucide-react'
import { GameTimer } from './game-timer'
import { OpponentStatus } from './opponent-status'
import { PlayerCard } from './player-card'
import type { OpponentInfo } from '@/hooks/useGameEngine'
import type { OpponentStatus as OpponentStatusType } from '@/hooks/useGameEngine'
import { useLanguage } from '@/components/language-provider'

interface ScoreboardProps {
  matchId?: string
  myDisplayName: string
  myAvatarInitial: string
  myPhotoURL?: string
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
  myPhotoURL,
  myScore,
  opponent,
  opponentScore,
  secondsLeft,
  opponentStatus,
  currentRound,
  format,
  isUnlimited,
}: ScoreboardProps) {
  const { t } = useLanguage()
  return (
    <header className="border-b border-border bg-card/40 backdrop-blur">
      <div className="mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 px-3 py-3 sm:items-start sm:gap-4 sm:px-6">
        {/* Player 1 — You */}
        <div className="min-w-0">
          <PlayerCard
            name={myDisplayName}
            subtitle={t('pvp.you')}
            avatarInitial={myAvatarInitial}
            photoURL={myPhotoURL}
            wins={myScore}
            winsLabel={t('pvp.wins')}
            align="left"
            isYou
          />
        </div>

        {/* Center — versus + timer */}
        <div className="flex flex-col items-center gap-2">
          <div className="text-xs font-medium text-muted-foreground sm:hidden">
            BO{format} · {t('pvp.round').replace('{n}', currentRound.toString())}
          </div>
          <div className="hidden items-center gap-1.5 text-[11px] sm:flex font-medium uppercase tracking-[0.2em] text-muted-foreground">
            <Swords className="size-3.5 text-foreground" />
            PvP · {t('room.bestOf').replace('{n}', format.toString())} · {t('pvp.round').replace('{n}', currentRound.toString())}
          </div>
          <GameTimer seconds={secondsLeft} isUnlimited={isUnlimited} />
          {matchId && (
            <span className="font-mono text-[10px] text-muted-foreground/50">
              {matchId.slice(0, 8).toUpperCase()}
            </span>
          )}
        </div>

        {/* Player 2 — Opponent */}
        <div className="flex min-w-0 flex-col items-center sm:items-end">
          <PlayerCard
            name={opponent?.displayName ?? '—'}
            subtitle={t('pvp.opponent')}
            avatarInitial={opponent?.avatarInitial ?? '?'}
            photoURL={opponent?.photoURL}
            wins={opponentScore}
            winsLabel={t('pvp.wins')}
            align="right"
          />
          <div className="sr-only sm:not-sr-only"><OpponentStatus status={opponentStatus} /></div>
        </div>
      </div>
    </header>
  )
}
