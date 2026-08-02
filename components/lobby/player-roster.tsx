'use client'

import { Crown, Check, UserPlus, Swords } from 'lucide-react'
import type { PlayerInfo } from '@/lib/use-lobby'

interface PlayerRosterProps {
  host: PlayerInfo | null
  guest: PlayerInfo | null
}

export function PlayerRoster({ host, guest }: PlayerRosterProps) {
  return (
    <section className="flex flex-col rounded-2xl border border-border bg-card/40 p-6">
      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-card">
          <Swords className="h-4 w-4 text-neon-cyan" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-foreground">Player Roster</h2>
          <p className="text-sm text-muted-foreground">Two minds enter, one prevails</p>
        </div>
      </div>

      <div className="mt-8 flex flex-1 flex-col items-stretch gap-4">
        {/* Host */}
        <div className="relative flex flex-1 flex-col items-center justify-center rounded-2xl border border-neon-cyan/30 bg-neon-cyan/[0.05] p-6 text-center transition-all">
          <span className="absolute left-4 top-4 flex items-center gap-1.5 rounded-full border border-neon-amber/30 bg-neon-amber/10 px-2.5 py-1 text-xs font-semibold text-neon-amber">
            <Crown className="h-3.5 w-3.5" />
            Host
          </span>
          {host ? (
            <>
              <div className="relative">
                <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-full border-2 border-neon-cyan/50 bg-neon-cyan/10">
                  <span className="text-3xl font-bold text-neon-cyan">
                    {host.avatarInitial}
                  </span>
                </div>
                {host.isReady && (
                  <span className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full border-2 border-card bg-neon-emerald">
                    <Check className="h-3.5 w-3.5 text-primary-foreground" strokeWidth={3} />
                  </span>
                )}
              </div>
              <p className="mt-4 text-base font-bold text-foreground">{host.displayName}</p>
              <p className="text-sm text-muted-foreground">Rank: Contender</p>
              {host.isReady ? (
                <span className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-neon-emerald/30 bg-neon-emerald/10 px-3 py-1 text-xs font-semibold text-neon-emerald">
                  <span className="h-1.5 w-1.5 rounded-full bg-neon-emerald" />
                  Ready
                </span>
              ) : (
                <span className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-muted-foreground/30 bg-muted-foreground/10 px-3 py-1 text-xs font-semibold text-muted-foreground">
                  <span className="h-1.5 w-1.5 rounded-full bg-muted-foreground" />
                  Not Ready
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
                <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-full border-2 border-neon-cyan/50 bg-neon-cyan/10">
                  <span className="text-3xl font-bold text-neon-cyan">
                    {guest.avatarInitial}
                  </span>
                </div>
                {guest.isReady && (
                  <span className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full border-2 border-card bg-neon-emerald">
                    <Check className="h-3.5 w-3.5 text-primary-foreground" strokeWidth={3} />
                  </span>
                )}
              </div>
              <p className="mt-4 text-base font-bold text-foreground">{guest.displayName}</p>
              <p className="text-sm text-muted-foreground">Rank: Contender</p>
              {guest.isReady ? (
                <span className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-neon-emerald/30 bg-neon-emerald/10 px-3 py-1 text-xs font-semibold text-neon-emerald">
                  <span className="h-1.5 w-1.5 rounded-full bg-neon-emerald" />
                  Ready
                </span>
              ) : (
                <span className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-muted-foreground/30 bg-muted-foreground/10 px-3 py-1 text-xs font-semibold text-muted-foreground">
                  <span className="h-1.5 w-1.5 rounded-full bg-muted-foreground" />
                  Not Ready
                </span>
              )}
            </>
          ) : (
            <div className="flex flex-col items-center animate-pulse">
              <div className="flex h-20 w-20 items-center justify-center rounded-full border-2 border-dashed border-border bg-card/60">
                <UserPlus className="h-8 w-8 text-muted-foreground" />
              </div>
              <p className="mt-4 text-base font-semibold text-muted-foreground">Empty Slot</p>
              <p className="mt-1 max-w-[16rem] text-sm text-muted-foreground/60 text-pretty">
                Waiting for opponent to join...
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
