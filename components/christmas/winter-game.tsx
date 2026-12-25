'use client'

import { useMemo, useState, useEffect, useRef, type ReactNode } from 'react'
import Link from 'next/link'
import { ArrowRight, Lightbulb, LockKeyhole, RotateCcw, Trophy, Undo2 } from 'lucide-react'
import { PlayerTag } from '@/components/ui/player-tag'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { canPlay, rewardIds, totals, type Track } from '@/lib/christmas/progress'
import { chimneyPuzzle, shortest, sleighPuzzle, type Puzzle } from '@/lib/christmas/puzzles'
import { levels } from '@/lib/christmas/levels'
import { generateFloor, type Floor } from '@/lib/christmas/endless'
import { useWinter, levelUrl, floorUrl, mapUrl } from './winter-provider'
import { WinterBar } from './winter-map'
import { IceBoard } from './ice-board'
import { RoofBoard } from './roof-board'

type GameProps = { track: Track, level: number, endless?: boolean }
export type Controls<S, M> = {
  state: S
  move: (move: M) => void
  hint?: M
  done: boolean
  message: (text: string) => void
}

export function WinterGame({ track, level, endless = false }: GameProps) {
  const { t, vi, progress } = useWinter()
  const unlocked = canPlay(progress, track, level, endless)
  const [floor, setFloor] = useState<Floor>()
  useEffect(() => {
    if (!unlocked || !endless) return
    // Searches run off the UI thread. Use the same seed if Workers are blocked.
    let worker: Worker
    try {
      worker = new Worker(new URL('../../lib/christmas/endless.worker.ts', import.meta.url), { type: 'module' })
      worker.onmessage = (event: MessageEvent<Floor>) => {
        setFloor(event.data)
        worker.terminate()
      }
      worker.onerror = event => {
        event.preventDefault()
        worker.terminate()
        setFloor(generateFloor(track, level))
      }
      worker.postMessage({ track, level })
    } catch {
      setFloor(generateFloor(track, level))
    }
    return () => worker?.terminate()
  }, [track, level, endless, unlocked])

  const board = endless ? floor : levels[track][level - 1]
  const stage = board?.stage
  const ice = useMemo(() => stage && track === 'sleigh' ? sleighPuzzle(stage) : null, [stage, track])
  const roof = useMemo(() => stage && track === 'chimney' ? chimneyPuzzle(stage) : null, [stage, track])
  const props = { track, level, endless }
  return <main data-campaign="christmas" className="event-page in-game">
    <div className="event-wrap">
      <WinterBar {...props}/>
      {!unlocked ? <section className="winter-loading">
        <LockKeyhole size={26}/>
        <p>{endless && progress[track].length < totals[track]
          ? vi ? 'Hoàn thành các màn cơ bản của trò này để mở Endless.' : 'Finish all basic levels in this game to unlock Endless.'
          : vi ? 'Hoàn thành màn trước để mở khóa màn này.' : 'Finish the previous level to unlock this one.'}</p>
        <Link className="event-action" href={mapUrl}>{t('events.ui.seeMap')}</Link>
      </section> : !board ? <section role="status" className="winter-loading">{t('common.loading')}</section> : ice ?
        <Play {...props} par={board.par} game={ice}>
          {controls => <IceBoard {...controls} width={board.stage.length}/>}
        </Play> : roof &&
        <Play {...props} par={board.par} game={roof}>
          {controls => <RoofBoard {...controls} puzzle={roof} stage={board.stage}/>}
        </Play>}
    </div>
  </main>
}

function Play<S,M>({ track, level, endless = false, par, game, children }: GameProps & {
  par: number
  game: Puzzle<S,M>, children: (controls: Controls<S,M>) => ReactNode
}) {
  const { progress, t, vi, save } = useWinter()
  const [history, setHistory] = useState([game.start])
  const [hint, setHint] = useState<M>()
  const [message, setMessage] = useState('')
  const [earned, setEarned] = useState<string[]>([])
  const [status, setStatus] = useState<'play'|'saving'|'error'|'saved'>('play')
  const [result, setResult] = useState(false)
  const [resetCount, setResetCount] = useState(0)
  const ended = useRef(false)
  const steps = history.length-1
  const state = history[steps]
  const finalLevel = level === totals[track] && !endless
  const nextUrl = endless ? floorUrl(track, level + 1)
    : finalLevel ? floorUrl(track, progress.endless[track] + 1) : levelUrl(track, level + 1)
  const done = status !== 'play'
  const ice = track === 'sleigh'
  const goal = ice
    ? vi ? 'Mở đường rồi kéo xe tới cổng vàng bên phải.' : 'Clear the lane and slide the sleigh to the golden gate.'
    : endless || level >= 4
      ? vi ? 'Gom đủ sao rồi dựng hộp quà trên miệng ống khói.' : 'Collect all the stars, then stand the gift on the chimney.'
      : vi ? 'Lăn hộp quà để dựng đứng trên miệng ống khói.' : 'Roll the gift until it stands upright on the chimney.'
  useEffect(() => {
    if (!done) return
    const timer = window.setTimeout(() => setResult(true), ice ? 540 : 860)
    return () => window.clearTimeout(timer)
  }, [done, ice])

  async function finish(count: number) {
    setStatus('saving')
    try {
      setEarned(await save(track, level, count, endless))
      setStatus('saved')
    } catch { setStatus('error') }
  }
  function play(move: M) {
    if (ended.current) return
    const next = game.apply(state, move)
    if (!next) return
    setHint(undefined)
    setMessage('')
    setHistory([...history, next])
    if (game.won(next)) {
      ended.current = true
      void finish(steps+1)
    }
  }
  function reset() {
    setResetCount(n => n+1)
    setResult(false)
    ended.current = false
    setHistory([game.start])
    setStatus('play')
    setEarned([])
    setMessage('')
    setHint(undefined)
  }
  function showHint() {
    const path = shortest(game, state)
    if (ice) setResetCount(n => n+1)
    setMessage(path?.length ? '' : vi ? 'Hãy hoàn tác hoặc chơi lại từ đầu.' : 'Undo a move or restart the level.')
    setHint(() => path?.[0])
  }
  return <section className="event-play winter-play" data-track={track} data-level={level} data-endless={endless || undefined}>
    <p className="game-hint">{goal}</p>
    <div className="winter-board">
      <div className="winter-stats">
        <span>{vi ? 'Số bước' : 'Moves'} <b>{steps}</b></span>
        <span>{vi ? 'Tối ưu' : 'Optimal'} <b>{par}</b></span>
        {endless ? <span>{vi ? 'Đã vượt' : 'Cleared'} <b>{progress.endless[track]}</b></span> :
          <span>{vi ? 'Kỷ lục' : 'Best'} <b>{progress[track][level-1] ?? '–'}</b></span>}
      </div>
      <div key={resetCount}>{children({ state, move: play, hint, done, message: setMessage })}</div>
      <p className="winter-feedback" role="status">{message || (hint ?
        vi ? 'Di chuyển theo mũi tên màu vàng.' : 'Follow the golden arrow.'
        : ice ? vi ? 'Kéo dọc theo từng khối hoặc chạm để chọn.' : 'Drag along a block or tap to select it.'
        : endless || level >= 6 ? vi ? 'Chỉ lăn ngang qua ô kính xanh.' : 'Keep the gift on its side over blue glass.'
        : vi ? 'Vuốt, dùng nút điều hướng hoặc phím mũi tên.' : 'Swipe, tap the controls or use the arrow keys.'
      )}</p>
    </div>
    <div className="winter-actions">
      <button disabled={!steps || done} onClick={() => {
        setMessage(''); setHint(undefined); setHistory(history.slice(0,-1))
      }}><Undo2 size={17}/>{vi ? 'Hoàn tác' : 'Undo'}</button>
      <button disabled={done} onClick={reset}><RotateCcw size={17}/>{vi ? 'Đặt lại' : 'Reset'}</button>
      <button disabled={done} onClick={showHint}><Lightbulb size={17}/>{vi ? 'Gợi ý' : 'Hint'}</button>
    </div>
    <Dialog open={result} onOpenChange={open => { if (!open && status === 'saved') reset() }}>
      <DialogContent className="event-modal event-result" data-campaign="christmas" showCloseButton={false} aria-describedby={undefined}>
        <Trophy size={35}/>
        <DialogTitle>{earned.includes(rewardIds.final)
          ? vi ? 'Trọn vẹn đêm Giáng sinh!' : 'Christmas deliveries complete!'
          : endless ? vi ? 'Đã vượt tầng!' : 'Floor cleared!' : t('events.ui.cleared')}</DialogTitle>
        <p>{endless ? vi ? 'Tầng' : 'Floor' : t('events.ui.level')} {level} · {steps} {vi ? 'bước' : 'moves'} · {steps === par ?
          vi ? 'Tối ưu!' : 'Perfect!' : (vi ? 'Tối ưu ' : 'Optimal ') + par}</p>
        {status === 'saving' && <span>{t('common.loading')}</span>}
        {status === 'error' && <>
          <p role="alert">{vi ? 'Chưa lưu được tiến độ.' : 'Could not save progress.'}</p>
          <button className="event-action" onClick={() => finish(steps)}>{t('events.ui.retry')}</button>
        </>}
        {earned.length > 0 && <div className="event-earned">
          <span>{t('events.ui.earned')}</span>
          {earned.map(id => <PlayerTag key={id} tagId={id}/>)}
        </div>}
        {status === 'saved' && <Link className="event-action" href={nextUrl}>
          {endless ? vi ? 'Tầng tiếp theo' : 'Next floor'
            : finalLevel ? vi ? 'Chơi Endless' : 'Play Endless' : t('events.bee.event.nextLevel')}<ArrowRight size={17}/>
        </Link>}
        <div className="event-result-links">
          <button disabled={status === 'saving'} onClick={reset}>{t('events.ui.again')}</button>
          <Link href={mapUrl}>{t('events.ui.seeMap')}</Link>
        </div>
      </DialogContent>
    </Dialog>
  </section>
}
