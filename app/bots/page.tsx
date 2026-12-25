'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, ArrowRight, Check, LockKeyhole, Trophy } from 'lucide-react'
import { useAuth } from '@/components/auth-provider'
import { AuthModal } from '@/components/auth-modal'
import { LanguageToggle } from '@/components/language-toggle'
import { PlayerTag } from '@/components/ui/player-tag'
import { BotAvatar } from '@/components/bots/bot-avatar'
import { useLabels } from '@/components/bots/labels'
import { BotMatch } from '@/components/bots/bot-match'
import { Choices, GamePicker, HistoryButton } from '@/components/bots/options'
import { botIds, bots, WINS_FOR_TAG, type Settings } from '@/lib/bots/roster'
import { emptyStats } from '@/lib/bots/record'
import { loadBotStats } from '@/lib/services/bot-stats'
import { DIFFICULTIES } from '@/lib/games'
import './bots.css'

function Arena({ uid }: { uid?: string }) {
  const { vi, rank, difficulty } = useLabels()
  const [stats, setStats] = useState(emptyStats)
  const [failed, setFailed] = useState(false)
  const [auth, setAuth] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [settings, setSettings] = useState<Settings>({
    bot: 'nemo', game: 'queens', difficulty: 'Easy', format: 1, limit: 600,
  })
  useEffect(() => {
    let current = true
    loadBotStats(uid).then(value => {
      if (current) setStats(prev => prev.played > value.played ? prev : value)
    })
      .catch(() => { if (current) setFailed(true) })
    return () => { current = false }
  }, [uid])

  const opponent = bots[settings.bot]
  const wins = stats.wins[settings.bot] ?? 0
  const unlocked = wins >= WINS_FOR_TAG
  const update = (changes: Partial<Settings>) => setSettings(prev => ({ ...prev, ...changes }))
  if (playing) return <BotMatch settings={settings} uid={uid} stats={stats}
    onSaved={next => { setStats(next); setFailed(false) }} leave={() => setPlaying(false)} />

  return <main className="bot-area" style={{ '--bot': opponent.color } as React.CSSProperties}>
    <nav className="flex items-center justify-between gap-2">
      <Link href="/" className="bot-link"><ArrowLeft size={16}/>{vi ? 'Trang chủ' : 'Home'}</Link>
      <div className="flex items-center gap-2"><LanguageToggle/><HistoryButton stats={stats}/></div>
    </nav>
    <h1 className="mt-5 font-serif text-4xl font-bold tracking-tight sm:text-5xl">{vi ? 'Đấu với máy' : 'VS Bot'}</h1>
    <p className="mt-2 text-sm text-muted-foreground sm:text-base">
      {vi ? 'Chọn đối thủ và cùng giải một đề. Ai hoàn thành trước sẽ thắng ván.' : 'Choose a rival and race on the same puzzle. Finish first to win the round.'}
    </p>
    <div className="bot-roster" role="group" aria-label={vi ? 'Chọn đối thủ' : 'Choose opponent'}>
      {botIds.map(id => {
        const bot = bots[id]
        return <button type="button" key={id} data-bot={id} aria-pressed={id === settings.bot}
          style={{ '--bot': bot.color } as React.CSSProperties} onClick={() => update({ bot: id })}>
          <span className="bot-check">{id === settings.bot && <Check size={13} strokeWidth={3}/>}</span>
          <BotAvatar id={id}/>
          <span><strong>{bot.name}</strong><small>{rank[bot.rank]}</small></span>
        </button>
      })}
    </div>
    <section className="bot-reward">
      <div className="flex items-center gap-2 text-sm">
        {unlocked ? <Trophy size={17}/> : <LockKeyhole size={16}/>}
        <span>{unlocked ? (vi ? 'Đã mở khóa' : 'Unlocked') : vi ? `Thắng ${opponent.name} để mở tag` : `Beat ${opponent.name} to unlock`}</span>
        <strong className="tabular-nums">{Math.min(wins, WINS_FOR_TAG)}/{WINS_FOR_TAG}</strong>
      </div>
      <PlayerTag tagId={opponent.tag} currentValue={wins} isUnlocked={unlocked}/>
    </section>
    <section className="bot-setup">
      <GamePicker game={settings.game} pick={game => update({ game })}/>
      <Choices label={vi ? 'Độ khó của đề' : 'Puzzle difficulty'} options={DIFFICULTIES} selected={settings.difficulty}
        set={difficulty => update({ difficulty })} format={difficulty}/>
      <Choices label={vi ? 'Thể thức' : 'Match format'} options={[1, 3, 5] as const} selected={settings.format}
        set={format => update({ format })} format={value => 'BO' + value}/>
      <Choices label={vi ? 'Thời gian mỗi ván' : 'Time per round'} options={[180, 300, 600, 900, 0]} selected={settings.limit}
        set={limit => update({ limit })} format={value => value ? value / 60 + (vi ? 'p' : 'm') : '∞'}/>
      <p className="text-sm leading-relaxed text-muted-foreground">
        {vi ? (settings.format === 1 ? 'Một ván quyết định thắng thua.' : `Đấu tối đa ${settings.format} ván, ai thắng nhiều ván hơn sẽ thắng trận.`)
          : (settings.format === 1 ? 'One round decides the match.' : `Most wins over up to ${settings.format} rounds takes the match.`)}
        {vi ? ' Thắng 5 trận với cùng một trò cũng được tính.' : ' Repeat wins on the same game count towards your tag.'}
      </p>
      <button className="bot-btn primary" onClick={() => { window.scrollTo(0, 0); setPlaying(true) }}>
        {vi ? 'Đấu với' : 'Play against'} {opponent.name}<ArrowRight size={18}/>
      </button>
    </section>
    {failed && <p role="alert" className="mt-3 text-sm">{vi ? 'Chưa tải được lịch sử.' : 'Could not load history.'}</p>}
    {!uid && <p className="mt-4 text-center text-xs leading-relaxed text-muted-foreground">
      {vi ? 'Tiến độ khách chỉ lưu trên trình duyệt này. ' : 'Guest progress stays in this browser. '}
      <button className="underline" onClick={() => setAuth(true)}>{vi ? 'Đăng nhập' : 'Sign in'}</button>
      {vi ? ' trước khi đấu để nhận tag trong hồ sơ.' : ' before playing to earn profile tags.'}
    </p>}
    {auth && <AuthModal onClose={() => setAuth(false)}/>}
  </main>
}

export default function BotsPage() {
  const { user, isLoading } = useAuth()
  if (isLoading) return <div className="m-auto mt-20 size-6 animate-spin rounded-full border-2 border-t-transparent" role="status"/>
  return <Arena key={user?.uid || 'guest'} uid={user?.uid}/>
}
