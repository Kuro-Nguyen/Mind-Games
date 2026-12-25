'use client'

import { useEffect, useRef, memo } from 'react'
import { ArrowUp, Star } from 'lucide-react'
import { directions, size, type Parcel, type chimneyPuzzle, type Direction, type Stage } from '@/lib/christmas/puzzles'
import { ParcelBox } from './parcel'
import { useWinter } from './winter-provider'
import type { Controls } from './winter-game'

type Puzzle = ReturnType<typeof chimneyPuzzle>
const star = 'M.5.08.62.34.91.38.70.59.75.87.5.73.24.87.30.59.09.38.38.34Z'

const Roof = memo(function Roof({ stage }: { stage: Stage }) {
  return <g>
    {stage.map((row,y) => [...row].map((tile,x) => {
      if (tile === '.') return null
      const bottom = !stage[y+1] || stage[y+1][x] === '.'
      const snow = !stage[y-1] || stage[y-1][x] === '.'
      const glass = tile === '~'
      return <g key={x + ',' + y} transform={`translate(${x} ${y})`}>
        {bottom && <>
          <rect y=".83" width="1" height=".39" rx=".03" fill="#17344c"/>
          <path d="M0 1.02H1" stroke="#963e3b" strokeWidth=".14"/>
          <path d="M0 1.08Q.5 1.2 1 1.08" fill="none" stroke="#09343f" strokeWidth=".03"/>
          <circle cx=".5" cy="1.14" r=".067" fill={['#ffcf66','#ff8378','#88f3db'][(x+y)%3]}/>
        </>}
        <rect x=".012" y=".012" width=".976" height=".976" rx=".073" stroke="#1c3c52" strokeWidth=".026"
          fill={glass ? '#78daf1' : (x+y)%2 ? '#47708a':'#507c93'}/>
        {glass ? <>
          <path d="M.1.46.46.1H.7L.1.7ZM.9.47.47.9H.3L.9.3Z" fill="#ddf8ff"/>
          <path d="M.18.11.45.32.4.55.76.91M.45.32.7.27.83.11M.4.55.2.75" stroke="#27849f" strokeWidth=".037" fill="none"/>
        </> : <>
          <path d="M.06.43Q.5.55.94.43M.5.49V.94M.07.86Q.5.98.93.86" stroke="#2b536e" strokeWidth=".04" fill="none"/>
          <path d="M.07.08H.93M.08.49Q.5.61.92.49" stroke="#88b3c7" strokeWidth=".029" fill="none"/>
        </>}
        {snow && !glass && <path d="M0 .08Q.25-.12.62 0Q.9-.08 1 .06V.17Q.77.29.62.18Q.46.39.28.24Q0 .34 0 .18Z" fill="#e2f6ff"/>}
        {tile==='C' && <g>
          <rect x=".005" y=".005" width=".99" height=".99" rx=".1" fill="#d06b48" stroke="#ffd27c" strokeWidth=".056"/>
          <path d="M.5 0V1M0 .49H1" stroke="#f6ae79" strokeWidth=".04"/>
          <rect x=".15" y=".15" width=".7" height=".7" rx=".075" fill="#321e2b" stroke="#8b3427" strokeWidth=".065"/>
          <path d="M.33.42.5.6.67.42" fill="none" stroke="#ffe68f" strokeWidth=".075" strokeLinecap="round"/>
        </g>}
      </g>
    }))}
  </g>
})

export function RoofBoard({ state, move, hint, done, message, puzzle, stage }: Controls<Parcel,Direction> & {
  puzzle: Puzzle, stage: Stage
}) {
  const { vi } = useWinter()
  const touch = useRef<{x:number,y:number} | undefined>(undefined)
  const [w,d] = size(state)
  const names = vi ? ['Lên','Phải','Xuống','Trái'] : ['Up','Right','Down','Left']
  const remaining = [...puzzle.stars.entries()].filter(([,bit]) => !(bit & state.stars))
  const thin = stage.some(row => row.includes('~'))
  function roll(dir: Direction) {
    if (done) return
    const attempt = puzzle.attempt(state, dir)
    if (typeof attempt !== 'string') return move(dir)
    const warnings = vi ? {
      edge: 'Hộp phải nằm trọn trên mái nhà.',
      thin: 'Kính mỏng chỉ chịu được hộp nằm ngang.',
      stars: 'Hãy thu thập đủ sao trước khi thả quà.',
    } : {
      edge: 'Keep the entire gift on the roof.',
      thin: 'Cross the glass on your side.',
      stars: 'Collect every star before dropping the gift.',
    }
    message(warnings[attempt])
  }
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey || document.querySelector('[role="dialog"]')) return
      const i = ['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'].indexOf(e.key)
      if (i === -1) return
      e.preventDefault()
      if (!e.repeat) roll(directions[i])
    }
    window.addEventListener('keydown',key)
    return () => window.removeEventListener('keydown',key)
  })

  return <>
    <div className="roof-scene"
      onPointerDown={e => {
        if (!e.isPrimary) return
        touch.current = { x:e.clientX, y:e.clientY }
        e.currentTarget.setPointerCapture(e.pointerId)
      }}
      onPointerCancel={() => { touch.current = undefined }}
      onPointerUp={e => {
        if (!e.isPrimary || !touch.current) return
        const x = e.clientX-touch.current.x, y = e.clientY-touch.current.y
        touch.current = undefined
        if (Math.max(Math.abs(x), Math.abs(y)) < 14) return
        roll(Math.abs(x)>Math.abs(y) ? x>0?'right':'left' : y>0?'down':'up')
      }}>
      <svg viewBox={`-.36 -1.14 ${stage[0].length+.85} ${stage.length+1.85}`} aria-label={vi?'Mái nhà':'Rooftop'}>
        <Roof stage={stage}/>
        {remaining.map(([key]) => <path key={key} transform={'translate('+key+')'} d={star} fill="#ffcd44" stroke="#fff3b2" strokeWidth=".045"/>)}
        {!done && <rect x={state.x+.02} y={state.y+.02} width={w-.04} height={d-.04} rx=".06"
          fill="#101837" fillOpacity=".45" stroke="#fff2b2" strokeWidth=".045"/>}
        <ParcelBox piece={state} won={done}/>
      </svg>
    </div>
    <div className="roof-key">
      <span><i className="chimney-key"/>{vi ? 'Ống khói' : 'Chimney'}</span>
      {puzzle.stars.size > 0 && <span><Star size={16} fill="#ffcc47" stroke="#a66914"/>{puzzle.stars.size-remaining.length}/{puzzle.stars.size}</span>}
      {thin && <span><i className="glass-key"/>{vi ? 'Kính mỏng' : 'Thin glass'}</span>}
    </div>
    <div className="roof-pad">
      {directions.map((dir,i) => <button type="button" key={dir} data-roll={dir} data-hint={dir===hint || undefined}
        aria-label={names[i]} onClick={() => roll(dir)} disabled={done}>
        <ArrowUp size={22} style={{ transform: 'rotate('+i*90+'deg)' }}/>
      </button>)}
    </div>
  </>
}
