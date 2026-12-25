'use client'

import Link from 'next/link'
import { useState } from 'react'
import { ArrowLeft, ArrowRight, Infinity as InfinityIcon, Check, CircleHelp, Gift, LockKeyhole, Play, Snowflake, TreePine, Trophy, X } from 'lucide-react'
import { AuthModal } from '@/components/auth-modal'
import { Dialog, DialogClose, DialogContent, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { PlayerTag } from '@/components/ui/player-tag'
import { tracks, rewardIds, canPlay, totals, totalBasic, milestones, endlessTarget, type Track } from '@/lib/christmas/progress'
import { useWinter, levelUrl, floorUrl, mapUrl } from './winter-provider'

export function WinterBar({ track, level, endless }: { track?: Track, level?: number, endless?: boolean }) {
  const { t, vi, titles } = useWinter()
  const guide = {
    sleigh: vi ? [
      'Kéo mỗi khối băng dọc theo chiều dài của nó. Các khối không thể đi xuyên nhau.',
      'Dọn đường rồi kéo xe tuần lộc đến cổng vàng bên phải. Một lần kéo dài vẫn chỉ tính một bước.',
      'Bạn cũng có thể chọn một khối rồi chạm vào ô đích hoặc dùng phím mũi tên.',
    ] : [
      'Slide each ice block along its length. Blocks cannot pass through one another.',
      'Clear the lane and drag the sleigh to the golden gate on the right. Each drag counts as one move.',
      'You can also select a block and tap its destination or use the arrow keys.',
    ],
    chimney: vi ? [
      'Vuốt trên mái nhà, chạm mũi tên hoặc dùng bàn phím để lăn hộp quà. Hộp phải luôn nằm trọn trên mái.',
      'Đưa hộp đến ống khói gạch đỏ ở tư thế đứng. Khi nằm ngang, hộp có thể lăn qua miệng ống.',
      'Từ màn 4, chạm đủ các ngôi sao trước khi thả quà. Từ màn 6, chỉ được nằm ngang trên kính xanh.',
    ] : [
      'Swipe the roof, tap the arrows or use the keyboard to roll the gift. Keep it on the roof.',
      'Stand the gift upright on the red chimney. You can roll across the opening on your side.',
      'From level 4, collect every star first. From level 6, cross blue glass only while lying down.',
    ],
  }
  return <header className="event-bar">
    <Link href={track ? mapUrl : '/'} aria-label={t(track ? 'events.ui.map' : 'profile.backToHome')}>
      <ArrowLeft size={17}/>{t(track ? 'events.ui.map' : 'profile.backToHome')}
    </Link>
    {track && <div className="event-level"><span>{titles[track]}</span>
      <h1>{endless ? <>{vi ? 'Tầng' : 'Floor'} {level}<small> · Endless</small></> :
        <>{t('events.ui.level')} {level}<small> / {totals[track]}</small></>}</h1>
    </div>}
    <Dialog>
      <DialogTrigger aria-label={t('events.ui.how')}><CircleHelp size={18}/><span>{t('events.ui.how')}</span></DialogTrigger>
      <DialogContent className="event-modal" data-campaign="christmas" showCloseButton={false} aria-describedby={undefined}>
        <DialogClose className="event-close" aria-label={t('events.ui.close')}><X size={19}/></DialogClose>
        <DialogTitle>{t('events.ui.how')}</DialogTitle>
        {tracks.filter(id => !track || id === track).map(id => <div key={id}>
          <h3 className="mb-2 font-bold">{titles[id]}</h3>
          <ol>{guide[id].map((rule,i) => <li key={rule} className="text-sm"><b>{i+1}</b>{rule}</li>)}</ol>
        </div>)}
        <p className="text-sm">{vi
          ? 'Hoàn thành các màn cơ bản của từng trò để mở Endless. Vượt tầng 10 để nhận tag Mythic và tiếp tục thử sức ở các tầng sau.'
          : 'Finish a game’s basic levels to unlock its Endless mode. Clear floor 10 for a Mythic tag and keep going as far as you like.'}</p>
        <DialogClose className="event-action">{t('events.ui.ready')}</DialogClose>
      </DialogContent>
    </Dialog>
  </header>
}

function TrackPanel({ track }: { track: Track }) {
  const { progress, titles, vi, t } = useWinter()
  const scores = progress[track]
  const floors = progress.endless[track]
  const ready = scores.length === totals[track]
  const RewardIcon = floors >= endlessTarget ? Check : LockKeyhole
  const endlessButton = <>
    <InfinityIcon size={25}/>
    <strong>Endless</strong>
    <span>{ready
      ? (vi ? 'Tầng ' : 'Floor ') + (floors + 1)
      : (vi ? 'Mở sau màn ' : 'Unlock after level ') + totals[track]}</span>
    {ready ? <ArrowRight size={17}/> : <LockKeyhole size={15}/>}
  </>
  const ice = track === 'sleigh'
  const Icon = ice ? Snowflake : Gift
  return <section className="campaign-panel winter-track" data-track={track}>
    <div className="map-heading"><h2><Icon size={21}/>{titles[track]}</h2><span>{scores.length} / {totals[track]}</span></div>
    <p>{ice ? (vi ? 'Trượt băng để mở lối cho xe tuần lộc.' : 'Slide the ice to clear a path for the sleigh.')
      : (vi ? 'Lăn hộp quà vào ống khói trên mái nhà.' : 'Roll your gift into the rooftop chimney.')}</p>
    <div className="winter-grid">
      {Array.from({ length: totals[track] }, (_, i) => {
        const n = i + 1
        const done = i < scores.length
        const unlocked = canPlay(progress, track, n)
        const label = t('events.ui.level') + ' ' + n
        const Status = done ? Check : unlocked ? Play : LockKeyhole
        const content = <>{n}<Status size={13} fill={unlocked && !done ? 'currentColor' : 'none'}/></>
        return unlocked ?
          <Link key={n} prefetch={false} href={levelUrl(track,n)} data-state={done ? 'done' : 'current'}
            aria-current={done ? undefined : 'step'} aria-label={label + ', ' + t(done ? 'events.ui.complete' : 'events.ui.play')}>
            {content}
          </Link> : <span key={n} aria-label={label + ', ' + t('events.ui.locked')}>{content}</span>
      })}
    </div>
    {rewardIds[track].map((id, i) => {
      const milestone = milestones[track][i]
      const Icon = milestone <= scores.length ? Check : LockKeyhole
      return <div key={id} className="winter-reward">
        <span><Icon size={14}/>{t('events.ui.level')} {milestone}</span>
        <PlayerTag tagId={id} isUnlocked={scores.length >= milestone} currentValue={scores.length} progressTarget={milestone}/>
      </div>
    })}
    <div className="winter-endless">
      {ready
        ? <Link prefetch={false} href={floorUrl(track, floors + 1)}>{endlessButton}</Link>
        : <div aria-disabled="true">{endlessButton}</div>}
    </div>
    <div className="winter-reward">
      <span><RewardIcon size={14}/>{vi ? 'Tầng' : 'Floor'} {endlessTarget}</span>
      <PlayerTag tagId={rewardIds.endless[track]} isUnlocked={floors >= endlessTarget}
        currentValue={floors} progressTarget={endlessTarget}/>
    </div>
  </section>
}

export function WinterMap() {
  const { t, vi, progress, guest, preview } = useWinter()
  const [signIn, setSignIn] = useState(false)
  const total = progress.sleigh.length + progress.chimney.length
  return <main className="event-page" data-campaign="christmas">
    <div className="event-wrap">
      <WinterBar/>
      <section className="event-cover">
        <span className="event-kicker">
          <TreePine size={16}/><span className="winter-category">{t('events.ui.events')} · </span>
          {totalBasic} {t('events.ui.levels')} · Endless
        </span>
        <h1>{vi ? 'Đêm Giáng sinh' : 'Christmas Eve'}</h1>
        <p>{vi ? 'Mở đường cho xe tuyết và đưa những món quà đến từng nhà trước khi trời sáng.' :
          'Clear a path through the ice and deliver the gifts before the first light of dawn.'}</p>
      </section>
      <section className="winter-prize">
        <Trophy size={26}/>
        <div>
          <h2>{total === totalBasic ? t('events.ui.earned') : vi ? 'Hoàn thành cả hai hành trình' : 'Complete both journeys'}</h2>
          <progress value={total} max={totalBasic} aria-label={t('events.bee.map.progress')}/>
        </div>
        <strong>{total} / {totalBasic}</strong>
        <PlayerTag tagId={rewardIds.final} isUnlocked={total >= totalBasic} currentValue={total} progressTarget={totalBasic}/>
      </section>
      <div className="winter-tracks">{tracks.map(track => <TrackPanel key={track} track={track}/>)}</div>
      <p className="winter-note">
        {preview ? (vi ? 'Bản chơi thử · Tiến độ và tag chỉ lưu trên trình duyệt này.' : 'Preview · Progress and tags stay in this browser.')
          : guest ? <>{vi ? 'Tiến độ khách chỉ lưu trên trình duyệt này. ' : 'Guest progress stays on this browser. '}
            <button className="underline" onClick={() => setSignIn(true)}>{vi ? 'Đăng nhập trước khi chơi để nhận tag hồ sơ.' : 'Sign in before playing for profile tags.'}</button></>
          : vi ? 'Tiến độ được lưu vào tài khoản.' : 'Progress is saved to your account.'}
      </p>
      {signIn && <AuthModal onClose={() => setSignIn(false)}/>}
    </div>
  </main>
}
