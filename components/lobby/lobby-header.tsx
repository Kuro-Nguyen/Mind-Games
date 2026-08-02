'use client'

import { Brain, ChevronDown, LogOut } from 'lucide-react'
import Link from 'next/link'
import { useAuth } from '@/components/auth-provider'

interface LobbyHeaderProps {
  roomId?: string
}

export function LobbyHeader({ roomId }: LobbyHeaderProps) {
  const { user, signOut } = useAuth()
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const displayName = (user as any)?.user_metadata?.display_name || user?.email?.split('@')[0] || 'Player'
  const initial = displayName[0]?.toUpperCase() || 'P'

  return (
    <header className="flex items-center justify-between border-b border-border bg-background/80 px-6 py-4 backdrop-blur-xl">
      <Link href="/" className="flex items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-full border border-neon-cyan/30 bg-neon-cyan/10">
          <Brain className="h-5 w-5 text-neon-cyan" strokeWidth={2} />
        </div>
        <span className="text-sm font-bold uppercase tracking-[0.2em] text-foreground">
          Mind Games
        </span>
      </Link>

      {roomId && (
        <div className="hidden items-center gap-2 rounded-full border border-border bg-card px-4 py-1.5 md:flex">
          <span className="font-mono text-xs text-muted-foreground">Room</span>
          <span className="font-mono text-sm font-bold text-neon-cyan">{roomId.toUpperCase()}</span>
        </div>
      )}

      {user ? (
        <button
          onClick={() => signOut()}
          className="flex items-center gap-2 rounded-full border border-border bg-card py-1.5 pl-1.5 pr-3 transition-colors hover:border-neon-cyan/40 group"
          title="Sign out"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-neon-cyan font-bold text-xs text-primary-foreground group-hover:bg-destructive group-hover:text-destructive-foreground transition-colors">
            <span className="group-hover:hidden">{initial}</span>
            <LogOut className="hidden h-3 w-3 group-hover:block" />
          </span>
          <span className="text-sm font-medium text-foreground">{displayName}</span>
          <ChevronDown className="h-4 w-4 text-muted-foreground" />
        </button>
      ) : (
        <div className="w-10" />
      )}
    </header>
  )
}
