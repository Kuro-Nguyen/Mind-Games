'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { User, Users, ArrowUpRight, ArrowRight } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import Link from 'next/link'

type Mode = {
  title: string
  description: string
  icon: LucideIcon
  iconClass: string
  glowClass: string
  borderClass: string
  badge: string
  badgeClass: string
  href: string
}

const MODES: Mode[] = [
  {
    title: 'Solo Practice',
    description: 'Sharpen skills at your own pace, no pressure.',
    icon: User,
    iconClass: 'text-neon-cyan bg-neon-cyan/12',
    glowClass: 'hover:shadow-[0_0_50px_-12px_var(--neon-cyan)]',
    borderClass: 'hover:border-neon-cyan/50',
    badge: 'Warm-up',
    badgeClass: 'text-neon-cyan bg-neon-cyan/10',
    href: '/solo/sudoku',
  },

  {
    title: 'Custom Room',
    description: 'Invite friends and set your own rules.',
    icon: Users,
    iconClass: 'text-neon-emerald bg-neon-emerald/12',
    glowClass: 'hover:shadow-[0_0_50px_-12px_var(--neon-emerald)]',
    borderClass: 'hover:border-neon-emerald/50',
    badge: 'Private',
    badgeClass: 'text-neon-emerald bg-neon-emerald/10',
    href: '/lobby/new',
  },
]

export function GameModes() {
  const [roomCode, setRoomCode] = useState('')
  const router = useRouter()

  function handleJoinRoom(e: React.FormEvent) {
    e.preventDefault()
    const code = roomCode.trim().toUpperCase()
    if (code) {
      router.push(`/lobby/${code}`)
    }
  }
  return (
    <section className="mx-auto max-w-7xl px-6 pt-12 pb-4">
      <div className="max-w-2xl">
        <p className="mb-3 text-xs font-medium tracking-[0.25em] text-neon-cyan uppercase">
          Choose your arena
        </p>
        <h1 className="text-4xl font-bold tracking-tight text-balance text-foreground md:text-5xl">
          Train your mind. Outthink the rest.
        </h1>
        <p className="mt-4 text-base leading-relaxed text-pretty text-muted-foreground">
          A focused, distraction-free space for logic puzzles. Pick a mode, choose your
          challenge, and let the deduction begin.
        </p>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2">
        {MODES.map((mode) => (
          <Link
            key={mode.title}
            href={mode.href}
            className={`group relative overflow-hidden rounded-2xl border border-border bg-card p-5 text-left transition-all duration-300 hover:-translate-y-1 ${mode.borderClass} ${mode.glowClass}`}
          >
            <div className="flex items-center justify-between">
              <span
                className={`flex size-11 items-center justify-center rounded-xl transition-transform duration-300 group-hover:scale-110 ${mode.iconClass}`}
              >
                <mode.icon className="size-5" />
              </span>
              <span
                className={`rounded-full px-2.5 py-1 text-[10px] font-semibold tracking-wide uppercase ${mode.badgeClass}`}
              >
                {mode.badge}
              </span>
            </div>
            <h2 className="mt-5 flex items-center gap-1 text-lg font-semibold text-foreground">
              {mode.title}
              <ArrowUpRight className="size-4 -translate-x-1 text-muted-foreground opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100" />
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
              {mode.description}
            </p>
          </Link>
        ))}
      </div>
      
      {/* Join Room Section */}
      <div className="mt-8 flex flex-col items-start gap-3 rounded-2xl border border-border bg-card/50 p-6 sm:max-w-md">
        <div>
          <h3 className="text-sm font-semibold text-foreground">Have an invite code?</h3>
          <p className="text-xs text-muted-foreground mt-1">
            Enter a 6-character room code to join a friend's lobby.
          </p>
        </div>
        <form onSubmit={handleJoinRoom} className="flex w-full items-center gap-2">
          <input
            type="text"
            placeholder="Room code"
            value={roomCode}
            onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
            maxLength={6}
            className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm uppercase tracking-widest text-foreground placeholder:text-muted-foreground/50 placeholder:normal-case placeholder:tracking-normal focus:border-neon-emerald/50 focus:outline-none focus:ring-2 focus:ring-neon-emerald/30"
          />
          <button
            type="submit"
            disabled={roomCode.trim().length === 0}
            className="flex shrink-0 items-center justify-center rounded-xl bg-neon-emerald px-4 py-2.5 text-sm font-bold text-primary-foreground shadow-[0_0_15px_-3px_var(--neon-emerald)] transition-all hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none"
          >
            Join <ArrowRight className="ml-1 size-4" />
          </button>
        </form>
      </div>
    </section>
  )
}
