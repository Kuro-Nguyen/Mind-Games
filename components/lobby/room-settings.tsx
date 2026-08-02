'use client'

import { useEffect, useState } from 'react'
import {
  Bomb,
  Box,
  Grid3x3,
  FlaskConical,
  Shapes,
  Calculator,
  Crown,
  Network,
  ArrowRightLeft,
  Check,
  Copy,
  Link2,
  Settings2,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

const FORMATS = ['Best of 1', 'Best of 3', 'Best of 5'] as const

type GameOption = {
  id: string
  name: string
  icon: LucideIcon
  colorClass: string
}

const GAMES: GameOption[] = [
  { id: 'minesweeper', name: 'Minesweeper', icon: Bomb, colorClass: 'text-neon-cyan' },
  { id: 'sudoku', name: 'Classic Sudoku', icon: Grid3x3, colorClass: 'text-neon-emerald' },
  { id: 'water-sort', name: 'Water Sort', icon: FlaskConical, colorClass: 'text-neon-amber' },
  { id: 'shikaku', name: 'Shikaku', icon: Shapes, colorClass: 'text-neon-rose' },
  { id: 'kakuro', name: 'Kakuro', icon: Calculator, colorClass: 'text-neon-cyan' },
  { id: 'queens', name: 'Queens', icon: Crown, colorClass: 'text-neon-emerald' },
  { id: 'pipes', name: 'Pipes', icon: Network, colorClass: 'text-neon-amber' },
  { id: 'binairo', name: 'Binairo', icon: ArrowRightLeft, colorClass: 'text-neon-violet' },
]

interface RoomSettingsProps {
  roomId: string
  isHost: boolean
  timeLimit: number
  setTimeLimit: (limit: number) => void
  difficulty: 'Easy' | 'Medium' | 'Hard' | 'Extreme'
  setDifficulty: (diff: 'Easy' | 'Medium' | 'Hard' | 'Extreme') => void
  selectedGames: string[]
  setSelectedGames: (games: string[]) => void
  format: string
  setFormat: (format: string) => void
}

const DIFFICULTIES = ['Easy', 'Medium', 'Hard', 'Extreme'] as const

const TIME_LIMITS = [
  { label: '3 min', value: 180 },
  { label: '5 min', value: 300 },
  { label: '10 min', value: 600 },
  { label: '15 min', value: 900 },
]

export function RoomSettings({ roomId, isHost, timeLimit, setTimeLimit, difficulty, setDifficulty, selectedGames, setSelectedGames, format, setFormat }: RoomSettingsProps) {
  const [copied, setCopied] = useState(false)
  const [roomUrl, setRoomUrl] = useState('')

  useEffect(() => {
    setRoomUrl(`${window.location.host}/lobby/${roomId.toUpperCase()}`)
  }, [roomId])

  function toggleGame(id: string) {
    if (!isHost) return
    const next = selectedGames.includes(id) 
      ? selectedGames.filter((g) => g !== id) 
      : [...selectedGames, id]
    // Require at least one game
    if (next.length > 0) {
      setSelectedGames(next)
    }
  }

  function copyLink() {
    const fullUrl = `${window.location.protocol}//${roomUrl}`
    navigator.clipboard?.writeText(fullUrl).catch(() => {})
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <section className="flex flex-col rounded-2xl border border-border bg-card/40 p-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-card">
            <Settings2 className="h-4 w-4 text-neon-cyan" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-foreground">Room Setup</h2>
            <p className="text-sm text-muted-foreground">Configure the rules of your match</p>
          </div>
        </div>
        {!isHost && (
          <span className="rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-muted-foreground">
            Host Controls
          </span>
        )}
      </div>

      {/* Format */}
      <div className="mt-8">
        <h3 className="text-xs font-semibold uppercase tracking-[0.15em] text-muted-foreground">
          Match Format
        </h3>
        <div className="mt-3 grid grid-cols-3 gap-2">
          {FORMATS.map((f) => {
            const active = format === f
            return (
              <button
                key={f}
                onClick={() => isHost && setFormat(f)}
                disabled={!isHost}
                className={[
                  'rounded-xl border px-3 py-3 text-sm font-semibold transition-colors',
                  active
                    ? 'border-neon-cyan/50 bg-neon-cyan/10 text-neon-cyan'
                    : 'border-border bg-card/40 text-muted-foreground',
                  isHost && !active ? 'hover:border-border/80 hover:text-foreground' : '',
                  !isHost ? 'cursor-default opacity-80' : '',
                ].join(' ')}
                aria-pressed={active}
              >
                {f}
              </button>
            )
          })}
        </div>
      </div>

      {/* Time Limit */}
      <div className="mt-8">
        <h3 className="text-xs font-semibold uppercase tracking-[0.15em] text-muted-foreground">
          Time Limit
        </h3>
        <div className="mt-3 grid grid-cols-4 gap-2">
          {TIME_LIMITS.map((t) => {
            const active = timeLimit === t.value
            return (
              <button
                key={t.value}
                onClick={() => isHost && setTimeLimit(t.value)}
                disabled={!isHost}
                className={[
                  'rounded-xl border px-3 py-3 text-sm font-semibold transition-colors',
                  active
                    ? 'border-neon-cyan/50 bg-neon-cyan/10 text-neon-cyan'
                    : 'border-border bg-card/40 text-muted-foreground',
                  isHost && !active ? 'hover:border-border/80 hover:text-foreground' : '',
                  !isHost ? 'cursor-default opacity-80' : '',
                ].join(' ')}
                aria-pressed={active}
              >
                {t.label}
              </button>
            )
          })}
        </div>
      </div>

      {/* Difficulty */}
      <div className="mt-8">
        <h3 className="text-xs font-semibold uppercase tracking-[0.15em] text-muted-foreground">
          Difficulty
        </h3>
        <div className="mt-3 grid grid-cols-4 gap-2">
          {DIFFICULTIES.map((d) => {
            const active = difficulty === d
            return (
              <button
                key={d}
                onClick={() => isHost && setDifficulty(d)}
                disabled={!isHost}
                className={[
                  'rounded-xl border px-3 py-3 text-sm font-semibold transition-colors',
                  active
                    ? 'border-neon-rose/50 bg-neon-rose/10 text-neon-rose'
                    : 'border-border bg-card/40 text-muted-foreground',
                  isHost && !active ? 'hover:border-border/80 hover:text-foreground' : '',
                  !isHost ? 'cursor-default opacity-80' : '',
                ].join(' ')}
                aria-pressed={active}
              >
                {d}
              </button>
            )
          })}
        </div>
      </div>

      {/* Games */}
      <div className="mt-8">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-semibold uppercase tracking-[0.15em] text-muted-foreground">
            Games in Rotation
          </h3>
          <span className="text-xs font-medium text-muted-foreground">
            {selectedGames.length} selected
          </span>
        </div>
        <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
          {GAMES.map((game) => {
            const active = selectedGames.includes(game.id)
            const Icon = game.icon
            return (
              <button
                key={game.id}
                onClick={() => toggleGame(game.id)}
                disabled={!isHost}
                className={[
                  'flex items-center gap-3 rounded-xl border px-3 py-3 text-left transition-colors',
                  active
                    ? 'border-neon-cyan/40 bg-neon-cyan/[0.06]'
                    : 'border-border bg-card/40',
                  isHost && !active ? 'hover:border-border/80' : '',
                  !isHost ? 'cursor-default opacity-80' : '',
                ].join(' ')}
                aria-pressed={active}
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border bg-background">
                  <Icon className={['h-4 w-4', game.colorClass].join(' ')} />
                </span>
                <span className="flex-1 text-sm font-medium text-foreground">{game.name}</span>
                <span
                  className={[
                    'flex h-5 w-5 items-center justify-center rounded-md border transition-colors',
                    active
                      ? 'border-neon-cyan bg-neon-cyan text-primary-foreground'
                      : 'border-border bg-transparent',
                  ].join(' ')}
                >
                  {active && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Invite link */}
      <div className="mt-8">
        <div className="mb-3 flex items-center gap-2 rounded-xl border border-border bg-background px-3 py-2.5">
          <Link2 className="h-4 w-4 shrink-0 text-muted-foreground" />
          <span className="truncate font-mono text-sm text-muted-foreground">{roomUrl || 'Loading...'}</span>
        </div>
        <button
          onClick={copyLink}
          className={[
            'flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3.5 text-sm font-bold transition-all',
            copied
              ? 'bg-neon-emerald text-primary-foreground'
              : 'bg-neon-cyan text-primary-foreground shadow-[0_0_24px_-6px_var(--neon-cyan)] hover:brightness-110',
          ].join(' ')}
        >
          {copied ? (
            <>
              <Check className="h-4 w-4" strokeWidth={3} />
              Copied to clipboard
            </>
          ) : (
            <>
              <Copy className="h-4 w-4" />
              Copy Invite Link
            </>
          )}
        </button>
      </div>
    </section>
  )
}
