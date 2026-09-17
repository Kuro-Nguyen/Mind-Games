'use client'

import { use, useEffect } from 'react'
import { Lock, Play } from 'lucide-react'
import { LobbyHeader } from '@/components/lobby/lobby-header'
import { RoomSettings } from '@/components/lobby/room-settings'
import { PlayerRoster } from '@/components/lobby/player-roster'
import { useLobby } from '@/hooks/useLobby'
import { useLanguage } from '@/components/language-provider'
import { PvpChat } from '@/components/pvp/pvp-chat'

interface LobbyPageProps {
  params: Promise<{ roomId: string }>
}

export default function LobbyPage({ params }: LobbyPageProps) {
  const { roomId } = use(params)
  const { t } = useLanguage()
  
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
        <p className="text-muted-foreground animate-pulse">{t('common.loading')}</p>
      </main>
    )
  }

  if (error) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-background">
        <div className="text-center">
          <div className="mb-6 rounded-lg border border-destructive/20 bg-destructive/10 px-4 py-3 text-sm font-semibold text-destructive-foreground">
            {error}
          </div>
          <a href="/" className="text-muted-foreground hover:text-foreground hover:underline">{t('pvp.returnHome')}</a>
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
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-muted-foreground">
            {t('room.privateRoom')}
          </p>
          <h1 className="mt-2 text-balance text-3xl font-bold tracking-tight sm:text-4xl">
            {t('room.customRoomLobby')}
          </h1>
          <p className="mt-2 max-w-xl text-muted-foreground text-pretty">
            {t('room.setupDesc')}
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
          <PlayerRoster host={host} guest={guest} roomId={roomId} />
        </div>

        {/* Start match CTA */}
        <div className="mt-10 flex flex-col items-center">
          {isHost && bothReady ? (
            <button
              onClick={startMatch}
              className="flex items-center justify-center gap-2 rounded-xl border border-primary bg-primary px-10 py-4 text-base font-bold text-primary-foreground transition-all hover:bg-primary/90 subtle-active-button"
            >
              <Play className="h-4 w-4" />
              {t('room.startMatch')}
            </button>
          ) : (
            <button
              onClick={toggleReady}
              className={[
                'flex items-center justify-center gap-2 rounded-xl border px-10 py-4 text-base font-bold transition-all subtle-active-button',
                myReadyState
                  ? 'border-primary bg-primary text-primary-foreground hover:bg-primary/90'
                  : 'border-border bg-card hover:bg-white/5 text-foreground'
              ].join(' ')}
            >
              {!myReadyState ? (
                <>
                  <Lock className="h-4 w-4" />
                  {t('room.readyUp')}
                </>
              ) : (
                <>
                  <Lock className="h-4 w-4" />
                  {isHost ? t('room.readyWaitingGuest') : t('room.readyWaitingHost')}
                </>
              )}
            </button>
          )}
          
          <p className="mt-3 flex items-center gap-2 text-sm text-muted-foreground">
            <Play className="h-3.5 w-3.5" />
            {t('room.hostWillStart')}
          </p>
        </div>
      </div>

      <PvpChat matchId={roomId} />
    </main>
  )
}
