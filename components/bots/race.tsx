import { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowLeft, Timer } from 'lucide-react'
import type { Round } from '@/lib/bots/round'
import { bots, type Outcome, type Score, type Settings } from '@/lib/bots/roster'
import { GAMES } from '@/lib/games'
import { BotAvatar } from './bot-avatar'
import { RaceBoard } from './race-board'
import { clock, useLabels } from './labels'

interface RaceProps {
  settings: Settings
  score: Score
  leave: () => void
  onFinish: (outcome: Outcome, seconds: number) => void
}

export function Race(props: RaceProps) {
  const { settings, leave } = props
  const { vi } = useLabels()
  const [round, setRound] = useState<Round>()
  const [attempt, setAttempt] = useState(0)
  const [error, setError] = useState(false)
  useEffect(() => {
    let active = true
    let worker: Worker
    let timer: number
    function start(retries: number) {
      const failed = () => {
        if (!active) return
        window.clearTimeout(timer)
        worker?.terminate()
        if (retries) start(retries - 1)
        else setError(true)
      }
      try {
        worker = new Worker(new URL('../../lib/bots/engine.worker.ts', import.meta.url), { type: 'module' })
        worker.onmessage = (e: MessageEvent<Round | null>) => {
          if (!active) return
          if (!e.data) return failed()
          window.clearTimeout(timer)
          worker.terminate()
          setRound(e.data)
        }
        worker.onerror = failed
        timer = window.setTimeout(failed, 10000)
        worker.postMessage(settings)
      } catch { failed() }
    }
    start(1)
    return () => {
      active = false
      window.clearTimeout(timer)
      worker?.terminate()
    }
  }, [settings, attempt])

  if (round) return <Running {...props} round={round}/>
  return <section className="bot-center">
    <BotAvatar id={settings.bot} size={138}/>
    {error ? <>
      <p role="alert">{vi ? 'Chưa tạo được đề. Hãy thử lại.' : 'Unable to prepare this puzzle. Please retry.'}</p>
      <button className="bot-btn primary" onClick={() => { setError(false); setAttempt(a => a + 1) }}>{vi ? 'Thử lại' : 'Retry'}</button>
    </> : <p role="status">{vi ? 'Đang chuẩn bị đề…' : 'Preparing puzzle…'}</p>}
    <button className="bot-link" onClick={leave}>{vi ? 'Quay lại' : 'Go back'}</button>
  </section>
}

function Running({ settings, round, score, onFinish, leave }: RaceProps & { round: Round }) {
  const { vi, status, rank, difficulty } = useLabels()
  const [elapsed, setElapsed] = useState(-3000)
  const [confirm, setConfirm] = useState(false)
  const started = useRef(0)
  const done = useRef(false)
  const bot = bots[settings.bot]
  const ticks = round.ticks
  const finish = ticks[ticks.length - 1].at
  const deadline = Math.min(finish, settings.limit ? settings.limit * 1000 : Infinity)
  // Compare the actual input timestamp with the deadline, even after a
  // throttled background tab. Rendering frequency never decides the winner.
  const advance = useCallback((solved: boolean) => {
    if (done.current) return
    const time = performance.now() - started.current
    if (time >= deadline || solved) {
      done.current = true
      setElapsed(Math.min(time, deadline))
      const result = time < deadline ? 'win' : finish <= deadline ? 'loss' : 'draw'
      onFinish(result, Math.round(Math.min(time, deadline) / 1000))
    } else setElapsed(time)
  }, [deadline, finish, onFinish])
  const win = useCallback(() => advance(true), [advance])
  useEffect(() => {
    if (!started.current) started.current = performance.now() + 3000
    // Sleep between changes to the clock, countdown and bot progress.
    let id: number
    let index = 0
    const refresh = () => {
      advance(false)
      if (done.current) return
      const time = performance.now() - started.current
      while (index < ticks.length && ticks[index].at <= time) index++
      const nextSecond = (Math.floor(time / 1000) + 1) * 1000
      const next = Math.min(nextSecond, ticks[index]?.at ?? Infinity, deadline)
      id = window.setTimeout(refresh, Math.max(1, Math.ceil(next - time)))
    }
    refresh()
    return () => window.clearTimeout(id)
  }, [advance, deadline, ticks])

  const game = GAMES.find(g => g.id === settings.game)!
  const title = game.title + ' · ' + difficulty(settings.difficulty)
  if (elapsed < 0) return <section className="bot-center">
    <p>{title} · BO{settings.format}</p>
    <BotAvatar id={settings.bot} size={138}/>
    <h2 className="text-xl font-semibold">{vi ? 'Bạn' : 'You'} vs {bot.name}</h2>
    <strong className="font-serif text-7xl tabular-nums" role="timer">{Math.ceil(-elapsed / 1000)}</strong>
    <button className="bot-link" onClick={leave}>{vi ? 'Hủy' : 'Cancel'}</button>
  </section>

  const seconds = Math.floor(elapsed / 1000)
  let index = 0
  while (index + 1 < ticks.length && ticks[index + 1].at <= elapsed) index++
  const tick = ticks[index]
  return <>
    <nav className="flex items-center justify-between gap-2 text-sm">
      <button className="bot-link" onClick={() => setConfirm(!confirm)}>
        <ArrowLeft size={16}/>{vi ? 'Rời trận' : 'Leave'}
      </button>
      <strong className="text-right">{title}</strong>
    </nav>
    {confirm && <div className="flex flex-wrap items-center justify-center gap-3 rounded-xl border bg-card p-3 text-sm">
      {vi ? 'Thoát và bỏ kết quả trận này?' : 'Leave and discard this match?'}
      <button className="bot-btn" onClick={() => setConfirm(false)}>{vi ? 'Tiếp tục' : 'Resume'}</button>
      <button className="bot-btn" onClick={leave}>{vi ? 'Thoát' : 'Exit'}</button>
    </div>}
    <header className="bot-score">
      <div className="flex flex-col">
        <strong>{vi ? 'Bạn' : 'You'} {score.player} – {score.bot} {bot.name}</strong>
        <small>BO{settings.format} · {vi ? 'Ván' : 'Round'} {score.rounds + 1}/{settings.format}</small>
      </div>
      <strong role="timer" className="flex items-center justify-end gap-2 text-xl tabular-nums">
        <Timer size={18}/>{clock(settings.limit ? settings.limit - seconds : seconds)}
      </strong>
      <div className="col-span-2 flex items-center gap-3 border-t pt-2">
        <BotAvatar id={settings.bot} size={48}/>
        <div className="min-w-0 flex-1">
          <div className="mb-1.5 flex items-center justify-between gap-2 text-xs">
            <span>{rank[bot.rank]} · {status[tick.action]}</span>
            <strong className="tabular-nums">{tick.percent}%</strong>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-muted" role="progressbar" aria-label={bot.name}
            aria-valuenow={tick.percent} aria-valuemin={0} aria-valuemax={100}>
            <div className="h-full rounded-full motion-safe:transition-all" style={{ width: tick.percent + '%', background: bot.color }}/>
          </div>
        </div>
      </div>
    </header>
    <RaceBoard initial={round.board} onWin={win}/>
  </>
}
