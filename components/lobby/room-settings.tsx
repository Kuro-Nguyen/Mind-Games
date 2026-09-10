'use client'

import { useEffect, useState } from 'react'
import {
  Grid3x3,
  FlaskConical,
  Shapes,
  Calculator,
  Crown,
  Network,
  ArrowRightLeft,
  Waypoints,
  ListOrdered,
  Check,
  Copy,
  Link2,
  Settings2,
  Grid2x2,
  Lightbulb,
  Move,
  Tent,
  CloudFog,
  Bomb,
  Grip,
} from 'lucide-react'

import type { LucideIcon } from 'lucide-react'
import { useLanguage } from '@/components/language-provider'

const FORMATS = ['Best of 1', 'Best of 3', 'Best of 5'] as const

type GameOption = {
  id: string
  name: string
  icon: LucideIcon
  colorClass: string
}

const GAMES: GameOption[] = [
  { id: 'sudoku', name: 'Classic Sudoku', icon: Grid3x3, colorClass: '' },
  { id: 'water-sort', name: 'Water Sort', icon: FlaskConical, colorClass: '' },
  { id: 'shikaku', name: 'Shikaku', icon: Shapes, colorClass: '' },
  { id: 'kakuro', name: 'Kakuro', icon: Calculator, colorClass: '' },
  { id: 'queens', name: 'Queens', icon: Crown, colorClass: '' },
  { id: 'pipes', name: 'Pipes', icon: Network, colorClass: '' },
  { id: 'binairo', name: 'Binairo', icon: ArrowRightLeft, colorClass: '' },
  { id: 'bridges', name: 'Bridges', icon: Waypoints, colorClass: '' },
  { id: 'futoshiki', name: 'Futoshiki', icon: ListOrdered, colorClass: '' },
  { id: 'light-up', name: 'Light Up', icon: Lightbulb, colorClass: '' },
  { id: 'shift-maze', name: 'Shift Maze', icon: Move, colorClass: '' },
  { id: 'tents-and-trees', name: 'Tents & Trees', icon: Tent, colorClass: '' },
  { id: 'fog-labyrinth', name: 'Fog Labyrinth', icon: CloudFog, colorClass: '' },
  { id: 'minesweeper', name: 'Minesweeper', icon: Bomb, colorClass: '' },
  { id: 'glyph-match', name: 'Glyph Match', icon: Grip, colorClass: '' },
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
  { label: 'Unlimited', value: 0 },
]

export function RoomSettings({ roomId, isHost, timeLimit, setTimeLimit, difficulty, setDifficulty, selectedGames, setSelectedGames, format, setFormat }: RoomSettingsProps) {
  const { t } = useLanguage()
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
            <Settings2 className="h-4 w-4 text-foreground" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-foreground">{t('room.roomSetup')}</h2>
            <p className="text-sm text-muted-foreground">{t('room.configureRules')}</p>
          </div>
        </div>
        {!isHost && (
          <span className="rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-muted-foreground">
            {t('room.host')}
          </span>
        )}
      </div>

      {/* Format */}
      <div className="mt-8">
        <h3 className="text-xs font-semibold uppercase tracking-[0.15em] text-muted-foreground">
          {t('room.matchFormat')}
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
                    ? 'border-border bg-foreground text-background'
                    : 'border-border bg-card/40 text-muted-foreground hover:bg-white/5',
                  isHost && !active ? 'hover:border-border/80 hover:text-foreground' : '',
                  !isHost ? 'cursor-default opacity-80' : '',
                ].join(' ')}
                aria-pressed={active}
              >
                {t('room.bestOf').replace('{n}', f.split(' ')[2] || '')}
              </button>
            )
          })}
        </div>
      </div>

      {/* Time Limit */}
      <div className="mt-8">
        <h3 className="text-xs font-semibold uppercase tracking-[0.15em] text-muted-foreground">
          {t('room.timeLimit')}
        </h3>
        <div className="mt-3 grid grid-cols-4 gap-2">
          {TIME_LIMITS.map((limit) => {
            const active = timeLimit === limit.value
            return (
              <button
                key={limit.value}
                onClick={() => isHost && setTimeLimit(limit.value)}
                disabled={!isHost}
                className={[
                  'rounded-xl border px-3 py-3 text-sm font-semibold transition-colors',
                  active
                    ? 'border-border bg-foreground text-background'
                    : 'border-border bg-card/40 text-muted-foreground hover:bg-white/5',
                  isHost && !active ? 'hover:border-border/80 hover:text-foreground' : '',
                  !isHost ? 'cursor-default opacity-80' : '',
                ].join(' ')}
                aria-pressed={active}
              >
                {limit.value === 0 ? t('room.unlimited') : limit.label}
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
                    ? 'border-border bg-foreground text-background'
                    : 'border-border bg-card/40 text-muted-foreground hover:bg-white/5',
                  isHost && !active ? 'hover:border-border/80 hover:text-foreground' : '',
                  !isHost ? 'cursor-default opacity-80' : '',
                ].join(' ')}
                aria-pressed={active}
              >
                {t(`lobby.difficulty.${d.toLowerCase()}` as any)}
              </button>
            )
          })}
        </div>
      </div>

      {/* Games */}
      <div className="mt-8">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-semibold uppercase tracking-[0.15em] text-muted-foreground">
            {t('room.gamesInRotation')}
          </h3>
          <span className="text-xs font-medium text-muted-foreground">
            {t('room.selected').replace('{n}', selectedGames.length.toString())}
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
                  'flex items-center gap-3 rounded-xl border px-3 py-3 text-left transition-colors subtle-hover-card',
                  active
                    ? 'border-border bg-card/60'
                    : 'border-border bg-card/10 opacity-60 hover:opacity-100',
                  isHost && !active ? 'hover:border-border/80' : '',
                  !isHost ? 'cursor-default opacity-80' : '',
                ].join(' ')}
                aria-pressed={active}
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border bg-background">
                  <Icon className="h-4 w-4 text-foreground" />
                </span>
                <span className="flex-1 text-sm font-medium text-foreground">{game.name}</span>
                <span
                  className={[
                    'flex h-5 w-5 items-center justify-center rounded-md border transition-colors',
                    active
                      ? 'border-primary bg-primary text-primary-foreground'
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
            'flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3.5 text-sm font-bold transition-all subtle-active-button',
            copied
              ? 'bg-primary text-primary-foreground'
              : 'bg-primary text-primary-foreground hover:bg-primary/90',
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
              {t('room.copyInvite')}
            </>
          )}
        </button>
      </div>
    </section>
  )
}
