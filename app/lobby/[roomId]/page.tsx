'use client'

import { use, useEffect } from 'react'
import { Lock, Play } from 'lucide-react'
import { LobbyHeader } from '@/components/lobby/lobby-header'
import { RoomSettings } from '@/components/lobby/room-settings'
import { PlayerRoster } from '@/components/lobby/player-roster'
import { useLobby } from '@/lib/use-lobby'

interface LobbyPageProps {
  params: Promise<{ roomId: string }>
}

export default function LobbyPage({ params }: LobbyPageProps) {
  const { roomId } = use(params)
  
  const {
    isLoading,
    error,
    isHost,
    host,
    guest,
    myReadyState,
    timeLimit,
    setTimeLimit,
    difficulty,
    setDifficulty,
    selectedGames,
    setSelectedGames,
    format,
    setFormat,
    toggleReady,
    startMatch,
  } = useLobby(roomId)

  if (isLoading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-background">
        <p className="text-muted-foreground animate-pulse">Joining room...</p>
      </main>
    )
  }

  if (error) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-background">
        <div className="text-center">
          <p className="text-destructive mb-4">{error}</p>
          <a href="/" className="text-neon-cyan hover:underline">Return to Home</a>
        </div>
      </main>
    )
  }

  const bothReady = host?.isReady && guest?.isReady

  return (
    <main className="min-h-screen bg-background text-foreground">
      <LobbyHeader roomId={roomId} />

      <div className="mx-auto w-full max-w-6xl px-6 py-10">
        <div className="mb-8">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-neon-cyan">
            Private Room
          </p>
          <h1 className="mt-2 text-balance text-3xl font-bold tracking-tight sm:text-4xl">
            Custom Room Lobby
          </h1>
          <p className="mt-2 max-w-xl text-muted-foreground text-pretty">
            Set the rules, invite a challenger, and start the match once both minds are ready.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <RoomSettings 
            roomId={roomId} 
            isHost={isHost} 
            timeLimit={timeLimit} 
            setTimeLimit={setTimeLimit} 
            difficulty={difficulty}
            setDifficulty={setDifficulty}
            selectedGames={selectedGames}
            setSelectedGames={setSelectedGames}
            format={format}
            setFormat={setFormat}
          />
          <PlayerRoster host={host} guest={guest} />
        </div>

        {/* Start match CTA */}
        <div className="mt-10 flex flex-col items-center">
          {isHost && bothReady ? (
            <button
              onClick={startMatch}
              className="flex items-center justify-center gap-2 rounded-xl border border-neon-cyan bg-neon-cyan px-10 py-4 text-base font-bold text-primary-foreground shadow-[0_0_24px_-6px_var(--neon-cyan)] transition-all hover:brightness-110"
            >
              <Play className="h-4 w-4" />
              Start Match
            </button>
          ) : (
            <button
              onClick={toggleReady}
              className={[
                'flex items-center justify-center gap-2 rounded-xl border px-10 py-4 text-base font-bold transition-all',
                myReadyState
                  ? 'border-neon-emerald bg-neon-emerald text-primary-foreground shadow-[0_0_24px_-6px_var(--neon-emerald)] hover:brightness-110'
                  : 'border-border bg-card hover:bg-secondary text-foreground'
              ].join(' ')}
            >
              {!myReadyState ? (
                <>
                  <Lock className="h-4 w-4" />
                  Ready Up
                </>
              ) : (
                <>
                  <Lock className="h-4 w-4" />
                  Ready (Waiting for {isHost ? 'Guest' : 'Host'})
                </>
              )}
            </button>
          )}
          
          <p className="mt-3 flex items-center gap-2 text-sm text-muted-foreground">
            <Play className="h-3.5 w-3.5" />
            Host will start the match when both are ready
          </p>
        </div>
      </div>
    </main>
  )
}
