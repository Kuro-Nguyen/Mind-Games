import { useEffect, useState } from 'react'
import { useResultReveal } from '@/hooks/useResultReveal'
import { ArrowRight, RotateCcw, Trophy } from 'lucide-react'
import { PlayerTag } from '@/components/ui/player-tag'
import { bots, initialScore, scoreRound, WINS_FOR_TAG, type Outcome, type Settings } from '@/lib/bots/roster'
import type { BotStats, MatchRecord } from '@/lib/bots/record'
import { saveBotMatch } from '@/lib/services/bot-stats'
import { GAMES } from '@/lib/games'
import { BotAvatar } from './bot-avatar'
import { Race } from './race'
import { clock, useLabels } from './labels'

interface MatchProps {
  settings: Settings
  uid?: string
  stats: BotStats
  onSaved: (stats: BotStats) => void
  leave: () => void
}

export function BotMatch({ settings, stats, uid, leave, onSaved }: MatchProps) {
  const { vi, result, difficulty } = useLabels()
  const [score, setScore] = useState(initialScore)
  const [duration, setDuration] = useState(0)
  const [round, setRound] = useState<Outcome>()
  const [previousScore, setPreviousScore] = useState(initialScore)
  const reveal = useResultReveal(!!round)
  useEffect(() => {
    if (reveal) window.scrollTo(0, 0)
  }, [reveal])
  const [match, setMatch] = useState<MatchRecord>()
  const [saving, setSaving] = useState<'idle' | 'saving' | 'failed'>('idle')
  const [earned, setEarned] = useState<string | null>(null)
  const bot = bots[settings.bot]
  const wins = stats.wins[settings.bot] ?? 0

  async function save(record: MatchRecord) {
    setSaving('saving')
    try {
      const updated = await saveBotMatch(record, uid)
      onSaved(updated.stats)
      setEarned(updated.earned)
      if (uid && updated.earned) {
        window.dispatchEvent(new CustomEvent('achievements-unlocked', { detail: [updated.earned] }))
      }
      setSaving('idle')
    } catch { setSaving('failed') }
  }

  function finish(outcome: Outcome, seconds: number) {
    const next = scoreRound(score, outcome, settings.format)
    setPreviousScore(score)
    setRound(outcome)
    setDuration(duration + seconds)
    setScore(next.score)
    if (!next.match) return
    const record = {
      ...settings, score: next.score, result: next.match, date: Date.now(),
      id: crypto.randomUUID(), seconds: duration + seconds,
    }
    setMatch(record)
    void save(record)
  }

  function playAgain() {
    if (match) {
      setScore(initialScore)
      setDuration(0)
      setMatch(undefined)
      setEarned(null)
    }
    setRound(undefined)
  }

  const game = GAMES.find(g => g.id === settings.game)!
  const outcome = match?.result ?? round
  return <main className="bot-area race-area" inert={!!outcome && !reveal} style={{ '--bot': bot.color } as React.CSSProperties}>
    {!outcome || !reveal ?
      <Race settings={settings} score={outcome ? previousScore : score} onFinish={finish} leave={leave}/>
    :
      <section className="bot-center bot-result result-drop" data-result={outcome}>
        <p className="text-sm text-muted-foreground">{game.title} · {difficulty(settings.difficulty)} · BO{settings.format}</p>
        <BotAvatar id={settings.bot} size={124}/>
        <h1 className="font-serif text-4xl font-bold">
          {vi ? result[outcome] + (match ? ' trận' : ' ván ' + score.rounds)
            : (match ? 'Match' : 'Round ' + score.rounds) + ' · ' + result[outcome]}
        </h1>
        <p className="flex items-center gap-4 font-semibold">
          {vi ? 'Bạn' : 'You'} <strong className="text-2xl">{score.player} – {score.bot}</strong> {bot.name}
        </p>
        <p className="text-sm text-muted-foreground">
          {vi ? 'Tổng thời gian' : 'Total time'} · {clock(duration)}
        </p>
        {match && <div className="flex flex-col items-center gap-3 py-2 text-sm">
          {saving === 'saving' ? <span role="status">{vi ? 'Đang lưu…' : 'Saving…'}</span> :
            saving === 'failed' ? <>
              <span role="alert">{vi ? 'Chưa lưu được kết quả.' : 'Result could not be saved.'}</span>
              <button className="bot-btn" onClick={() => save(match)}>{vi ? 'Lưu lại' : 'Retry save'}</button>
            </> : <>
              <span className="flex items-center gap-2">
                {earned && <Trophy size={16}/>}
                {earned ? (vi ? 'Vừa mở khóa' : 'Just unlocked') : vi ? 'Tiến độ tag' : 'Tag progress'}
                <strong>{Math.min(wins, WINS_FOR_TAG)}/{WINS_FOR_TAG}</strong>
              </span>
              <PlayerTag tagId={bot.tag} currentValue={wins} isUnlocked={wins >= WINS_FOR_TAG}/>
              {!uid && <small>{vi ? 'Chế độ khách · Chỉ lưu trên trình duyệt này' : 'Guest · Saved in this browser only'}</small>}
            </>}
        </div>}
        <button className="bot-btn primary" disabled={saving === 'saving'} onClick={playAgain}>
          {match ? <><RotateCcw size={16}/>{vi ? 'Tái đấu' : 'Rematch'}</> :
            <>{vi ? 'Ván tiếp theo' : 'Next round'}<ArrowRight size={16}/></>}
        </button>
        <button className="bot-link" onClick={leave}>{vi ? 'Đổi đối thủ hoặc trò chơi' : 'Change opponent or game'}</button>
      </section>}
  </main>
}
