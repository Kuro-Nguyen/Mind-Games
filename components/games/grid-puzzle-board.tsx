'use client'

import { useCallback, useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import { ArrowRight, Maximize2, Minimize2, RotateCcw, RotateCw, Sun } from 'lucide-react'
import { useLanguage } from '@/components/language-provider'
import { crossCells, foldPairs, gridWon, inspectNetwork, lane, moveGrid, point,
  type GridState, type Move, type Network } from '@/lib/grid-puzzles'
import css from './grid-board.module.css'

type Props = {
  state: GridState
  disabled: boolean
  onStateChange: (state: GridState) => void
  onUndoStateChange: (canUndo: boolean, undo: () => void) => void
}
type Play = (move: Move) => void
const range = (n: number) => Array.from({length:n},(_,i)=>i)
const position = (n:number, slot:number) => {
  const {x,y} = point(n,slot)
  return {left:x*100/n+'%',top:y*100/n+'%'}
}
function cellName(n:number,i:number,vi:boolean){
  return (vi?'Hàng ':'Row ')+(1+Math.floor(i/n))+(vi?', cột ':', column ')+(i%n+1)
}

function Knots({state, play, disabled}: {state:Network, play:Play, disabled:boolean}) {
  const vi = useLanguage().locale==='vi'
  const { n, board, edges } = state
  const surface = useRef<HTMLDivElement>(null)
  const [selected, select] = useState<number|null>(null)
  const [preview, setPreview] = useState<Network|null>(null)
  const drag = useRef<{id:number,node:number,x:number,y:number,slot?:number} | null>(null)
  const draft = preview ?? state
  const {lines,knots,marks} = inspectNetwork(draft)
  const points = draft.board.map(slot=>point(n,slot))

  function cancel(){
    drag.current=null
    setPreview(null)
    select(null)
  }
  useEffect(()=>{ cancel() },[state,disabled])
  useEffect(()=>{
    const el=surface.current!
    // Pointer handlers own knot taps. Avoid a synthetic mouse gesture on release.
    const stop=(e:TouchEvent)=>{
      if(e.cancelable && (e.target as Element).closest('[data-node]')) e.preventDefault()
    }
    el.addEventListener('touchstart',stop,{passive:false})
    return ()=>el.removeEventListener('touchstart',stop)
  },[])

  function target(e:PointerEvent<HTMLDivElement>){
    const rect=e.currentTarget.getBoundingClientRect()
    const col=Math.floor((e.clientX-rect.left)*n/rect.width)
    const row=Math.floor((e.clientY-rect.top)*n/rect.height)
    return col<0 || row<0 || col>=n || row>=n ? -1 : row*n+col
  }
  function choose(node:number){
    if(!disabled)select(selected===node?null:node)
  }
  function drop(node:number,slot:number){
    cancel()
    play({kind:'untangle',node,slot})
  }
  return <>
    <div ref={surface} className={css.net} data-selected={selected!=null}
      onPointerCancel={cancel}
      onLostPointerCapture={e=>{ if(e.target===e.currentTarget && drag.current)cancel() }}
      onPointerMove={e=>{
        const d=drag.current
        if(!d || d.id!==e.pointerId || disabled)return
        if(d.slot==null && Math.hypot(e.clientX-d.x,e.clientY-d.y)<6)return
        const slot=target(e)
        if(slot===d.slot)return
        d.slot=slot
        select(d.node)
        setPreview(moveGrid(state,{kind:'untangle',node:d.node,slot}))
      }}
      onPointerUp={e=>{
        const d=drag.current
        if(!d || d.id!==e.pointerId)return
        drag.current=null
        if(d.slot==null && Math.hypot(e.clientX-d.x,e.clientY-d.y)<6)choose(d.node)
        else drop(d.node,target(e))
      }}>
      <svg className={css.wires} viewBox={`0 0 ${n} ${n}`} aria-hidden="true">
        {edges.map(([a,b],i)=><line key={i} x1={points[a].x} y1={points[a].y} x2={points[b].x} y2={points[b].y}
          stroke={lines.has(i)?'#dd6656':'#348f7b'} strokeWidth={n*.008}/>)}
        {marks.map(({x,y},i)=><g key={i} transform={`translate(${x} ${y}) scale(${n*.01})`}>
          <circle r="1.8" fill="#fffefa"/><path d="M-.8 -.8 .8 .8M-.8 .8 .8 -.8" stroke="#c63a2a" strokeWidth=".62" strokeLinecap="round"/>
        </g>)}
      </svg>
      {range(n*n).filter(slot=>!draft.board.includes(slot)).map(slot=>
        <button key={'slot'+slot} type="button" data-slot={slot} className={css.hole} style={position(n,slot)}
          aria-label={(vi?'Ô trống, ':'Empty, ')+cellName(n,slot,vi)}
          onClick={()=>{if(selected!==null)drop(selected,slot)}}>+</button>)}
      {draft.board.map((slot,node)=>
        <button key={node} type="button" className={css.knot} style={position(n,slot)}
          data-node={node} data-stuck={knots.has(node)} aria-pressed={selected===node}
          aria-label={(vi?'Nút ':'Knot ')+(node+1)+', '+cellName(n,slot,vi)}
          onClick={e=>{if(e.detail===0)choose(node)}}
          onPointerDown={e=>{
            if(disabled||drag.current||e.button!==0)return
            drag.current={node,id:e.pointerId,x:e.clientX,y:e.clientY}
            surface.current?.setPointerCapture(e.pointerId)
          }}/>)}
    </div>
    <div className={css.readout}>
      <span>{marks.length+knots.size}{vi?' chỗ vướng':' tangles'}</span>
      <span>{selected!=null ? (vi?'Chọn ô trống +':'Pick an empty +') :
        (n*n-board.length)+(vi?' ô trống':' empty')}</span>
    </div>
  </>
}

function Paper({value}:{value:number}){
  return <span className={css.paper} data-ink={value}><i/></span>
}

type Tiles = Exclude<GridState,Network>
function TilesBoard({state,play}:{state:Tiles,play:Play}){
  const vi=useLanguage().locale==='vi'
  const {gameType:id, n, board, goal}=state
  const [expanded, setExpanded] = useState(false)
  const [turn, setTurn]=useState<1|-1>(-1)
  const [lit, light]=useState<number[]>([])
  const [printed, print]=useState<number[]>([])
  const [flap, setFlap]=useState<{move:Extract<Move,{kind:'fold'}>, before:number[], step:number}|null>(null)
  const swipe=useRef<{id:number, start:number,x:number,y:number}|null>(null)
  const tiles=useRef<HTMLDivElement>(null)
  const count=board.filter((x,i)=>goal[i]===x).length
  const numbered=id==='grid-shift'||id==='twiddle'
  function clear(){light([]);print([])}
  function hover(cells:number[],target:number[]=[]){
    const show=()=>{light(cells);print(target)}
    return {onMouseEnter:show,onMouseLeave:clear,onFocus:show,onBlur:clear}
  }

  function apply(move:Move){
    clear()
    const next=moveGrid(state,move)
    if(next===state)return
    // Commit immediately. Motion is cosmetic and never delays the win signal.
    if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const cells=tiles.current!.querySelectorAll<HTMLElement>('[data-tile]')
      const animate=(i:number,from:string,origin='center')=>{
        cells[i].getAnimations().forEach(a=>a.cancel())
        cells[i].style.transformOrigin=origin
        cells[i].animate([{transform:from},{transform:'none'}],{duration:180,easing:'ease-out'})
      }
      if(move.kind==='fold')setFlap({move,before:board,step:next.steps})
      if(move.kind==='flip')crossCells(n,move.cell).forEach(i=>animate(i,'rotateX(89deg)'))
      if(move.kind==='twiddle'){
        const k=move.pivot
        ;[k,k+1,k+n,k+n+1].forEach((i,j)=>{
          animate(i,`rotate(${-90*move.turn}deg)`,`${j%2?0:100}% ${j<2?100:0}%`)
          cells[i].firstElementChild?.animate([{transform:`rotate(${90*move.turn}deg)`},{transform:'none'}],{duration:180,easing:'ease-out'})
        })
      }
      if(move.kind==='grid-shift'){
        for(const i of lane(n,move.axis,move.index)){
          animate(i,`translate${move.axis==='row'?'X':'Y'}(${-100*move.turn}%)`)
        }
      }
    }
    play(move)
  }

  return <>
    {id==='twiddle'&&<div className={css.header}>
      <span>{vi?'Hướng xoay':'Rotation'}</span>
      <div className={css.switch}>
        <button type="button" aria-pressed={turn<0} onClick={()=>setTurn(-1)}><RotateCcw/>{vi?'Trái':'Left'}</button>
        <button type="button" aria-pressed={turn>0} onClick={()=>setTurn(1)}><RotateCw/>{vi?'Phải':'Right'}</button>
      </div>
    </div>}
    {id==='fold'&&<div className={css.header}>
      <div className={css.guides}>
        <span><ArrowRight/>{vi?'Từ trái sang phải':'Left to right'}</span>
        <span><ArrowRight className="rotate-90"/>{vi?'Từ trên xuống':'Top to bottom'}</span>
      </div>
      <button type="button" className={css.target} aria-expanded={expanded}
        onClick={()=>setExpanded(open=>!open)}
        aria-label={expanded?(vi?'Thu nhỏ mẫu':'Shrink target'):(vi?'Phóng to mẫu':'Enlarge target')}>
        <span>{vi?'Mẫu':'Target'}{expanded?<Minimize2/>:<Maximize2/>}</span>
        <span className={css.mini}>{goal.map((v,i)=><Paper key={i} value={v}/>)}</span>
      </button>
    </div>}
    <div className={css.area}>
      {expanded&&<button className={css.comparison} type="button" onClick={()=>setExpanded(false)}
        aria-label={vi?'Trở về bàn chơi':'Return to puzzle'} onKeyDown={e=>{if(e.key==='Escape')setExpanded(false)}}>
        <span>{vi?'Mẫu':'Target'} <Minimize2 size={15}/></span>
        <span className={css.tiles}>{goal.map((v,i)=><span className={css.cell} key={i}><Paper value={v}/></span>)}</span>
      </button>}
      <div className={css.frame} inert={expanded} aria-hidden={expanded}>
        <div className={css.tiles} ref={tiles}
          onPointerDown={e=>{
            if(id!=='grid-shift'||swipe.current||e.button!==0)return
            const cell=(e.target as HTMLElement).closest<HTMLElement>('[data-tile]')
            if(!cell)return
            swipe.current={id:e.pointerId,start:Number(cell.dataset.tile),x:e.clientX,y:e.clientY}
            e.currentTarget.setPointerCapture(e.pointerId)
          }}
          onLostPointerCapture={()=>{swipe.current=null}}
          onPointerUp={e=>{
            const s=swipe.current
            if(!s||s.id!==e.pointerId)return
            swipe.current=null
            const dx=e.clientX-s.x, dy=e.clientY-s.y
            if(Math.max(Math.abs(dx),Math.abs(dy))<12)return
            const row=Math.abs(dx)>Math.abs(dy)
            apply({kind:'grid-shift',axis:row?'row':'column',index:row?Math.floor(s.start/n):s.start%n,turn:(row?dx:dy)>0?1:-1})
          }}>
          {board.map((value,i)=>{
            const props={'data-tile':i,'data-lit':lit.includes(i),className:css.cell}
            if(id==='flip')return <button key={i} type="button" {...props} aria-label={cellName(n,i,vi)}
              aria-pressed={!!value} onClick={()=>apply({kind:'flip',cell:i})} {...hover(crossCells(n,i))}>
              <span>{value?<Sun/>:<i/>}</span>
            </button>
            return <div key={i} {...props} data-correct={numbered&&value===goal[i]} data-print={printed.includes(i)}>
              {numbered?<span>{value}</span>:<Paper value={value}/>}
              {flap?.step===state.steps && flap.before[i]!==value &&
                <div className={css.previousInk} key={flap.step}><Paper value={flap.before[i]}/></div>}
            </div>
          })}
          {flap&&flap.step===state.steps&&<div className={css.flap} key={flap.step} data-axis={flap.move.axis}
            onAnimationEnd={()=>setFlap(null)} aria-hidden="true"
            style={{transformOrigin:flap.move.axis==='row'?`50% ${100*flap.move.crease/n}%`:`${100*flap.move.crease/n}% 50%`}}>
            {flap.before.map((v,i)=><div key={i} className={css.cell}>
              {(flap.move.axis==='row'?Math.floor(i/n):i%n)<flap.move.crease&&<Paper value={v}/>}
            </div>)}
          </div>}
        </div>
        {id==='twiddle' && range(n*n).filter(i=>i%n<n-1&&i<n*(n-1)).map(i=>
          <button type="button" key={i} className={css.pivot} data-pivot={i}
            style={{left:100*(i%n+1)/n+'%',top:100*(Math.floor(i/n)+1)/n+'%'}}
            aria-label={(vi?'Xoay từ ':'Rotate from ')+cellName(n,i,vi)}
            {...hover([i,i+1,i+n,i+n+1])}
            onClick={()=>apply({kind:'twiddle',pivot:i,turn})}
            onContextMenu={e=>{e.preventDefault();apply({kind:'twiddle',pivot:i,turn:turn===1?-1:1})}}>
            {turn>0?<RotateCw/>:<RotateCcw/>}
          </button>)}
        {id==='grid-shift' && (['row','column'] as const).map(axis=>([1,-1] as const).map(direction=>{
          const row=axis==='row'
          const label=row?(direction>0?(vi?'Sang phải':'Right'):(vi?'Sang trái':'Left')):
            (direction>0?(vi?'Xuống':'Down'):(vi?'Lên':'Up'))
          return <div className={css.arrows} key={axis+direction} data-axis={axis} data-dir={direction}>
            {range(n).map(index=><button type="button" key={index} data-index={index}
              aria-label={label+' '+(index+1)} {...hover(lane(n,axis,index))}
              onClick={()=>apply({kind:'grid-shift',axis,index,turn:direction})}><ArrowRight/></button>)}
          </div>
        }))}
        {id==='fold' && (['row','column'] as const).map(axis=>range(n-1).map(i=>{
          const crease=i+1
          const pairs=foldPairs(n,axis,crease)
          return <button key={axis+crease} type="button" className={css.seam} data-axis={axis} data-crease={crease}
            style={axis==='row'?{top:100*crease/n+'%'}:{left:100*crease/n+'%'}}
            aria-label={(axis==='row'?(vi?'Gấp sau hàng ':'Fold after row '):(vi?'Gấp sau cột ':'Fold after column '))+crease}
            {...hover(pairs.map(p=>p[0]),pairs.map(p=>p[1]))}
            onClick={()=>apply({kind:'fold',axis,crease})}>{crease}<ArrowRight/></button>
        }))}
      </div>
    </div>
    <div className={css.readout}>
      <span>{count}/{n*n} {id==='flip'?(vi?'đèn sáng':'lit'):(vi?'ô đúng':'correct')}</span>
      {numbered&&<span><i/>{vi?'Đúng vị trí':'In place'}</span>}
    </div>
  </>
}

export function GridPuzzleBoard({state,disabled,onStateChange,onUndoStateChange}:Props){
  const { locale } = useLanguage()
  const [history,setHistory]=useState<GridState[]>([])
  const undo=useCallback(()=>{
    if(disabled||!history.length)return
    onStateChange(history[history.length-1])
    setHistory(last=>last.slice(0,-1))
  },[history,disabled,onStateChange])
  useEffect(()=>{onUndoStateChange(history.length>0,undo)},[history,undo,onUndoStateChange])
  function play(move:Move){
    if(disabled||gridWon(state))return
    const next=moveGrid(state,move)
    if(next===state)return
    setHistory(last=>[...last.slice(-149),state])
    onStateChange(next)
  }
  return <div className={css.root} data-grid-game={state.gameType} data-size={state.n} style={{'--size':state.n} as CSSProperties}
    inert={disabled} aria-disabled={disabled}>
    {state.gameType==='untangle'?<Knots state={state} play={play} disabled={disabled}/>:<TilesBoard state={state} play={play}/>}
    <span className={css.steps} aria-live="polite">{state.steps} {locale==='vi'?'bước':'moves'}</span>
  </div>
}
