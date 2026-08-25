'use client'

import { Crown, Check, UserPlus, Swords } from 'lucide-react'
import type { PlayerInfo } from '@/lib/use-lobby'
import { useLanguage } from '@/components/language-provider'
import Image from 'next/image'
import { PlayerTag } from '@/components/ui/player-tag'

interface PlayerRosterProps {
  host: PlayerInfo | null
  guest: PlayerInfo | null
}

export function PlayerRoster({ host, guest }: PlayerRosterProps) {
  const { t } = useLanguage()
  return (
    <section className="flex flex-col rounded-2xl border border-border bg-card/40 p-6">
      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-card">
          <Swords className="h-4 w-4 text-foreground" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-foreground">{t('room.playerRoster')}</h2>
          <p className="text-sm text-muted-foreground">{t('room.rosterDesc')}</p>
        </div>
      </div>

      <div className="mt-8 flex flex-1 flex-col items-stretch gap-4">
        {/* Host */}
        <div className="relative flex flex-1 flex-col items-center justify-center rounded-2xl border border-border bg-card p-6 text-center transition-all">
          <span className="absolute left-4 top-4 flex items-center gap-1.5 rounded-full border border-border bg-card px-2.5 py-1 text-xs font-semibold text-foreground">
            <Crown className="h-3.5 w-3.5" />
            {t('room.host')}
          </span>
          {host ? (
            <>
              <div className="relative">
                <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-full border border-border bg-background">
                  {host.photoURL ? (
                    <Image src={host.photoURL} alt={host.displayName} width={80} height={80} className="h-full w-full object-cover" />
                  ) : (
                    <span className="text-3xl font-bold text-foreground">
                      {host.avatarInitial}
                    </span>
                  )}
                </div>
                {host.isReady && (
                  <span className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full border-2 border-background bg-primary">
                    <Check className="h-3.5 w-3.5 text-primary-foreground" strokeWidth={3} />
                  </span>
                )}
              </div>
              <p className="mt-4 text-base font-bold text-foreground">{host.displayName}</p>
              {host.equippedTags && host.equippedTags.length > 0 && (
                <div className="flex flex-wrap items-center justify-center gap-2 mt-2 mb-1">
                  {host.equippedTags.map((tagId) => (
                    <PlayerTag key={tagId} tagId={tagId} />
                  ))}
                </div>
              )}
              {host.isReady ? (
                <span className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1 text-xs font-semibold text-foreground">
                  <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                  {t('room.ready')}
                </span>
              ) : (
                <span className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-muted-foreground/30 bg-muted-foreground/10 px-3 py-1 text-xs font-semibold text-muted-foreground">
                  <span className="h-1.5 w-1.5 rounded-full bg-muted-foreground" />
                  {t('room.notReady')}
                </span>
              )}
            </>
          ) : (
            <div className="flex flex-col items-center opacity-50">
              <div className="flex h-20 w-20 items-center justify-center rounded-full border-2 border-dashed border-border bg-card/60">
                <UserPlus className="h-8 w-8 text-muted-foreground" />
              </div>
              <p className="mt-4 text-base font-semibold text-muted-foreground">Waiting for host...</p>
            </div>
          )}
        </div>

        {/* VS divider */}
        <div className="flex items-center justify-center">
          <span className="rounded-full border border-border bg-background px-4 py-1 text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground">
            VS
          </span>
        </div>

        {/* Guest */}
        <div className="flex flex-1 flex-col items-center justify-center rounded-2xl border-2 border-dashed border-border bg-background/40 p-6 text-center transition-all">
          {guest ? (
            <>
              <div className="relative">
                <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-full border border-border bg-background">
                  {guest.photoURL ? (
                    <Image src={guest.photoURL} alt={guest.displayName} width={80} height={80} className="h-full w-full object-cover" />
                  ) : (
                    <span className="text-3xl font-bold text-foreground">
                      {guest.avatarInitial}
                    </span>
                  )}
                </div>
                {guest.isReady && (
                  <span className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full border-2 border-background bg-primary">
                    <Check className="h-3.5 w-3.5 text-primary-foreground" strokeWidth={3} />
                  </span>
                )}
              </div>
              <p className="mt-4 text-base font-bold text-foreground">{guest.displayName}</p>
              {guest.equippedTags && guest.equippedTags.length > 0 && (
                <div className="flex flex-wrap items-center justify-center gap-2 mt-2 mb-1">
                  {guest.equippedTags.map((tagId) => (
                    <PlayerTag key={tagId} tagId={tagId} />
                  ))}
                </div>
              )}
              {guest.isReady ? (
                <span className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1 text-xs font-semibold text-foreground">
                  <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                  {t('room.ready')}
                </span>
              ) : (
                <span className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-muted-foreground/30 bg-muted-foreground/10 px-3 py-1 text-xs font-semibold text-muted-foreground">
                  <span className="h-1.5 w-1.5 rounded-full bg-muted-foreground" />
                  {t('room.notReady')}
                </span>
              )}
            </>
          ) : (
            <div className="flex flex-col items-center animate-pulse">
              <div className="flex h-20 w-20 items-center justify-center rounded-full border-2 border-dashed border-border bg-card/60">
                <UserPlus className="h-8 w-8 text-muted-foreground" />
              </div>
              <p className="mt-4 text-base font-semibold text-muted-foreground">{t('room.emptySlot')}</p>
              <p className="mt-1 max-w-[16rem] text-sm text-muted-foreground/60 text-pretty">
                {t('room.waitingOpponent')}
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
