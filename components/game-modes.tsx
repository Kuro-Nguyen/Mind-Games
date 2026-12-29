'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Bot } from 'lucide-react'
import { GAMES } from '@/lib/games'
import { useLanguage } from '@/components/language-provider'

// ── Inline SVG Icons ──────────────────────────────────────────────────────────
function IconUser({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <circle cx="12" cy="8" r="3.5" stroke="currentColor" strokeWidth="1.6" />
      <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  )
}

function IconUsers({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <circle cx="9" cy="8" r="3" stroke="currentColor" strokeWidth="1.6" />
      <path d="M2 20c0-3.3 3.1-6 7-6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="16" cy="8" r="3" stroke="currentColor" strokeWidth="1.6" />
      <path d="M22 20c0-3.3-3.1-6-7-6s-7 2.7-7 6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  )
}

function IconArrowUpRight({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path d="M7 17L17 7M17 7H8M17 7v9" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function IconArrowRight({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

// ── Types ─────────────────────────────────────────────────────────────────────
type IconComponent = React.FC<{ className?: string }>

type Mode = {
  title: string
  description: string
  icon: IconComponent
  iconClass: string
  borderClass: string
  badge: string
  badgeClass: string
  href: string
}

export function GameModes() {
  const { t, locale } = useLanguage()
  const [roomCode, setRoomCode] = useState('')
  const router = useRouter()

  const MODES: Mode[] = [
    {
      title: t('lobby.soloPractice'),
      description: t('lobby.soloDesc'),
      icon: IconUser,
      iconClass: 'text-pastel-blue-fg bg-pastel-blue',
      borderClass: 'hover:border-pastel-blue-fg/30',
      badge: t('lobby.warmUp'),
      badgeClass: 'text-pastel-blue-fg bg-pastel-blue',
      href: '/solo/practice',
    },
    {
      title: locale === 'vi' ? 'Đấu với máy' : 'VS Bot',
      description: locale === 'vi' ? `Thử sức với 4 bot trong ${GAMES.length} trò chơi và mở khóa tag riêng.` : `Challenge four bots across ${GAMES.length} games and unlock their unique tags.`,
      icon: Bot,
      iconClass: 'text-pastel-yellow-fg bg-pastel-yellow',
      borderClass: 'hover:border-pastel-yellow-fg/30',
      badge: '1 vs 1',
      badgeClass: 'text-pastel-yellow-fg bg-pastel-yellow',
      href: '/bots',
    },
    {
      title: t('lobby.playFriends'),
      description: t('lobby.playFriendsDesc'),
      icon: IconUsers,
      iconClass: 'text-pastel-green-fg bg-pastel-green',
      borderClass: 'hover:border-pastel-green-fg/30',
      badge: t('lobby.private'),
      badgeClass: 'text-pastel-green-fg bg-pastel-green',
      href: '/lobby/new',
    },
  ]

  function handleJoinRoom(e: React.FormEvent) {
    e.preventDefault()
    const code = roomCode.trim().toUpperCase()
    if (code) {
      router.push(`/lobby/${code}`)
    }
  }
  return (
    <section className="mx-auto max-w-5xl px-6 pt-5 pb-8">
      <div className="max-w-2xl">
        <p className="mb-3 text-xs font-medium tracking-widest text-muted-foreground uppercase">
          {t('lobby.chooseArena')}
        </p>
        {/* Editorial serif h1 per spec */}
        <h1 className="font-serif text-4xl font-bold tracking-tight text-balance text-foreground md:text-5xl lg:text-6xl" style={{ letterSpacing: '-0.025em', lineHeight: '1.1' }}>
          {t('lobby.trainMind')}
        </h1>
        <p className="mt-4 text-base leading-relaxed text-pretty text-muted-foreground max-w-xl">
          {t('lobby.heroDesc')}
        </p>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-3">
        {MODES.map((mode) => (
          <Link
            key={mode.title}
            href={mode.href}
            className={`group relative overflow-hidden rounded-lg border border-border bg-card p-6 md:p-8 text-left subtle-hover-card transition-colors ${mode.borderClass}`}
          >
            <div className="flex items-center justify-between">
              <span
                className={`flex size-10 items-center justify-center rounded-md ${mode.iconClass}`}
              >
                <mode.icon className="size-4" />
              </span>
              <span
                className={`rounded px-2 py-0.5 text-[10px] font-semibold tracking-wide uppercase ${mode.badgeClass}`}
              >
                {mode.badge}
              </span>
            </div>
            <h2 className="mt-5 flex items-center gap-1 text-xl md:text-2xl font-bold text-foreground">
              {mode.title}
              <IconArrowUpRight className="size-4 -translate-x-1 text-muted-foreground opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100" />
            </h2>
            <p className="mt-2 text-sm md:text-base leading-relaxed text-muted-foreground">
              {mode.description}
            </p>
          </Link>
        ))}
      </div>
      
      {/* Join Room Section */}
      <div className="mt-8 flex flex-col items-start gap-3 rounded-lg border border-border bg-card p-6 md:p-8 sm:max-w-md">
        <div>
          <h3 className="text-xl md:text-2xl font-bold text-foreground">{t('lobby.haveInvite')}</h3>
          <p className="text-sm md:text-base text-muted-foreground mt-2">
            {t('lobby.enterCode')}
          </p>
        </div>
        <form onSubmit={handleJoinRoom} className="flex w-full items-center gap-2 mt-1">
          <input
            type="text"
            placeholder={t('lobby.roomCode')}
            value={roomCode}
            onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
            maxLength={6}
            className="w-full rounded border border-border bg-background px-3 py-1.5 text-sm uppercase tracking-widest text-foreground placeholder:text-muted-foreground/50 placeholder:normal-case placeholder:tracking-normal focus:border-foreground/30 focus:outline-none transition-colors"
          />
          <button
            type="submit"
            disabled={roomCode.trim().length === 0}
            className="flex shrink-0 items-center justify-center rounded bg-foreground px-3 py-1.5 text-xs font-semibold text-background subtle-active-button hover:opacity-90 transition-opacity disabled:cursor-not-allowed disabled:opacity-50"
          >
            {t('lobby.joinRoom')} <IconArrowRight className="ml-1 size-3" />
          </button>
        </form>
      </div>
    </section>
  )
}
