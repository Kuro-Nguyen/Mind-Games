'use client'

import { useRef, useState, type PointerEvent } from 'react'
import { ChevronRight, ChevronsUpDown, ChevronsLeftRight, Snowflake } from 'lucide-react'
import { slideRange, type IceBlock, type IceState, type Slide } from '@/lib/christmas/puzzles'
import { useWinter } from './winter-provider'
import type { Controls } from './winter-game'

interface Drag {
  pointer: number
  start: number
  cell: number
  offset: number
  block: IceBlock
}

export function IceBoard({ state, move, hint, done, message, width }: Controls<IceState,Slide> & { width: number }) {
  const lane = state.find(block => block.id === 'S')!.y
  const fraction = (n: number) => (100 * n / width) + '%'
  const { vi } = useWinter()
  const board = useRef<HTMLDivElement>(null)
  const dragging = useRef<Drag | null>(null)
  const [selected, setSelected] = useState<string>()
  const [offset, setOffset] = useState(0)
  const active = state.find(b => b.id === (selected ?? hint?.id))
  const [min, max] = active ? slideRange(state, active, width) : [0, 0]
  function slide(id: string, by: number) {
    setSelected(undefined)
    setOffset(0)
    move({ id, by })
  }
  function grab(e: PointerEvent<HTMLButtonElement>, block: IceBlock) {
    if (done || !e.isPrimary || e.button !== 0 || !board.current) return
    const [lo, hi] = slideRange(state, block, width)
    if (lo === hi) message(vi ? 'Khối này đang bị chặn.' : 'This piece is blocked.')
    else message('')
    e.currentTarget.setPointerCapture(e.pointerId)
    dragging.current = {
      pointer: e.pointerId, start: block.vertical ? e.clientY : e.clientX,
      offset: 0, cell: board.current.getBoundingClientRect().width / width, block,
    }
    setSelected(block.id)
    setOffset(0)
  }
  function drag(e: PointerEvent<HTMLButtonElement>, release: boolean) {
    const info = dragging.current
    if (!info || info.pointer !== e.pointerId) return
    const { block, start, cell } = info
    const [lo, hi] = slideRange(state, block, width)
    const raw = ((block.vertical ? e.clientY : e.clientX) - start) / cell
    info.offset = Math.max(lo, Math.min(hi, raw))
    if (!release) return setOffset(info.offset)
    dragging.current = null
    setOffset(0)
    const by = Math.round(info.offset)
    if (by) slide(block.id, by)
  }

  const targets = []
  if (active && !done && !offset) {
    for (let n=min; n<=max; n++) {
      if (n===0) continue
      const diff = n < 0 ? n : n + active.length - 1
      const x = active.x + (active.vertical ? 0 : diff)
      const y = active.y + (active.vertical ? diff : 0)
      const recommended = hint?.id === active.id && hint.by === n
      targets.push(<button key={n} className="ice-destination" data-by={n} data-hint={recommended || undefined}
        aria-label={(vi ? 'Di chuyển đến ' : 'Move to ') + (x+1) + ', ' + (y+1)}
        style={{ left: fraction(x), top: fraction(y) }} onClick={() => slide(active.id, n)}>
        <ChevronRight size={21} style={{ transform: 'rotate(' + ((active.vertical ? 90 : 0) + (n < 0 ? 180 : 0)) + 'deg)' }}/>
      </button>)
    }
  }
  return <div className="ice-lake">
    <div className="ice-board" ref={board} style={{ '--cells': width, '--lane': lane } as React.CSSProperties}>
      <div className="sled-lane"><ChevronRight/><ChevronRight/></div>
      <div className="sled-gate"><ChevronRight strokeWidth={3}/></div>
      {state.map(b => {
        const sled = b.id === 'S'
        const n = selected === b.id ? offset : 0
        const Mark = b.vertical ? ChevronsUpDown : ChevronsLeftRight
        const name = sled ? (vi ? 'Xe tuần lộc' : 'Sleigh') : (vi ? 'Băng ' : 'Ice ') + b.id
        return <button key={b.id} type="button" data-block={b.id} disabled={done}
          className={'ice-piece' + (sled ? ' red-sleigh' : '')}
          aria-label={name + ', ' + (b.vertical ? vi ? 'dọc' : 'vertical' : vi ? 'ngang' : 'horizontal')}
          aria-pressed={selected === b.id} data-dir={b.vertical?'v':'h'}
          data-hint={hint?.id === b.id || undefined}
          style={{
            left: fraction(b.x + (b.vertical ? 0 : n)), top: fraction(b.y + (b.vertical ? n : 0)),
            width: fraction(b.vertical ? 1 : b.length), height: fraction(b.vertical ? b.length : 1),
            transition: n ? 'none' : undefined,
          }}
          onPointerDown={e => grab(e,b)}
          onPointerMove={e => drag(e,false)}
          onPointerUp={e => drag(e,true)}
          onLostPointerCapture={() => { dragging.current = null; setOffset(0) }}
          onClick={e => { if (e.detail === 0) setSelected(b.id) }}
          onKeyDown={e => {
            const [prev,next] = b.vertical ? ['ArrowUp','ArrowDown'] : ['ArrowLeft','ArrowRight']
            if (e.key !== prev && e.key !== next) return
            e.preventDefault()
            slide(b.id, e.key === prev ? -1 : 1)
          }}>
          <span>{sled ? <i/> : <><Snowflake strokeWidth={1.5}/><Mark strokeWidth={2}/></>}</span>
        </button>
      })}
      {targets}
    </div>
  </div>
}
