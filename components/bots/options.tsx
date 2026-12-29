import { ChevronDown, History } from 'lucide-react'
import { Dialog, DialogTrigger, DialogClose, DialogTitle, DialogContent, DialogDescription } from '@/components/ui/dialog'
import type { BotStats } from '@/lib/bots/record'
import { bots } from '@/lib/bots/roster'
import { GAMES } from '@/lib/games'
import { isGridGame } from '@/lib/grid-puzzles'
import { BotAvatar } from './bot-avatar'
import { useLabels, clock } from './labels'

export function HistoryButton({ stats }: { stats: BotStats }) {
  const { vi, result, difficulty } = useLabels()
  const wins = Object.values(stats.wins).reduce((a, b) => a + b, 0)
  return <Dialog>
    <DialogTrigger className="bot-btn"><History size={16}/>{vi ? 'Lịch sử' : 'History'}</DialogTrigger>
    <DialogContent>
      <DialogTitle>{vi ? 'Lịch sử đấu máy' : 'Bot match history'}</DialogTitle>
      <DialogDescription>
        {vi ? `Thắng ${wins} trong ${stats.played} trận · 20 trận gần nhất` : `${wins} wins in ${stats.played} matches · Last 20 matches`}
      </DialogDescription>
      <div className="max-h-[60dvh] overflow-y-auto">
        {stats.history.length === 0 && <p className="py-6 text-center text-sm">{vi ? 'Bạn chưa đấu trận nào.' : 'No matches yet.'}</p>}
        {stats.history.map(m => <div className="flex items-center gap-2 border-t py-3 text-sm" key={m.id}>
          <BotAvatar id={m.bot} size={42}/>
          <div className="grow">
            <strong>{bots[m.bot].name}</strong> · {GAMES.find(g => g.id === m.game)?.title}
            <p className="text-xs text-muted-foreground">
              {new Date(m.date).toLocaleDateString(vi ? 'vi-VN' : 'en-US')} · {difficulty(m.difficulty)} · BO{m.format} · {clock(m.seconds)}
            </p>
          </div>
          <div className="text-center text-xs"><strong className="block text-base">{m.score.player} – {m.score.bot}</strong>{result[m.result]}</div>
        </div>)}
      </div>
    </DialogContent>
  </Dialog>
}

export function GamePicker({ game, pick }: { game: string, pick: (id: string) => void }) {
  const { vi } = useLabels()
  const current = GAMES.find(g => g.id === game)!
  return <div>
    <span id="bot-game-title" className="bot-label">{vi ? 'Trò chơi' : 'Game'}</span>
    <Dialog>
      <DialogTrigger className="bot-game" aria-describedby="bot-game-title">
        <current.icon className="size-7"/>{current.title}<ChevronDown className="ml-auto" size={17}/>
      </DialogTrigger>
      <DialogContent className="max-h-[88dvh] overflow-y-auto p-4 sm:max-w-2xl sm:p-6" aria-describedby={undefined}>
        <DialogTitle>{vi ? 'Chọn trò chơi' : 'Choose a game'}</DialogTitle>
        {[true, false].map(recent => <section key={String(recent)}>
          <h3 className="mb-2 text-sm font-medium text-muted-foreground">
            {recent ? (vi ? 'Mới trong VS Bot' : 'New in VS Bot') : (vi ? 'Các trò khác' : 'More games')}
          </h3>
          <div className={recent
            ? "grid grid-cols-6 gap-2 max-sm:[&>button]:col-span-2 max-sm:[&>button:nth-child(n+4)]:col-span-3 sm:grid-cols-5"
            : "grid grid-cols-2 gap-2 sm:grid-cols-5"}>
            {GAMES.filter(g => isGridGame(g.id) === recent).map(g => <DialogClose key={g.id} data-choice={g.id} className="bot-choice"
              aria-pressed={g.id === game} onClick={() => pick(g.id)}>
              <g.icon className="size-8"/>{g.title}
            </DialogClose>)}
          </div>
        </section>)}
      </DialogContent>
    </Dialog>
  </div>
}

export function Choices<T extends string | number>({ label, options, selected, set, format }: {
  label: string, options: readonly T[], selected: T, set: (v: T) => void, format: (v: T) => string
}) {
  return <fieldset className="min-w-0">
    <legend className="bot-label">{label}</legend>
    <div className="bot-options">
      {options.map(value => <button key={value} type="button" aria-pressed={value === selected}
        onClick={() => set(value)}>{format(value)}</button>)}
    </div>
  </fieldset>
}
