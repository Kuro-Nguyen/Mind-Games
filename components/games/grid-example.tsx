import { moveGrid, point, type GridGame, type GridState, type Move } from '@/lib/grid-puzzles'

const examples: Record<GridGame,{n:number,board:number[],move:Move}> = {
  flip: {n:3, board:[1,0,1,0,0,0,1,0,1], move:{kind:'flip',cell:4}},
  fold: {n:4, board:[0,1,2,3,1,2,3,0,2,3,0,1,3,0,1,2], move:{kind:'fold',axis:'column',crease:2}},
  twiddle: {n:3, board:[4,1,3,5,2,6,7,8,9], move:{kind:'twiddle',pivot:0,turn:-1}},
  'grid-shift': {n:4, board:[4,1,2,3,5,6,7,8,9,10,11,12,13,14,15,16], move:{kind:'grid-shift',axis:'row',index:0,turn:-1}},
  untangle: {n:3, board:[0,8,2,6], move:{kind:'untangle',node:1,slot:3}},
}

// Show one legal move, computed with exactly the same rules as the board.
export function GridExample({id}:{id:GridGame}){
  const {n,board,move}=examples[id]
  const base={n,board,initial:board,steps:0}
  const state:GridState=id==='untangle'?{...base,gameType:id,edges:[[0,1],[2,3]]}:{...base,gameType:id,goal:[]}
  const next=moveGrid(state,move)
  const size=120/n
  return <svg className="mb-4 w-full max-w-xs" viewBox="0 0 290 122" aria-hidden="true">
    <path d="M133 61h24m-8-8 8 8-8 8" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
    {[board,next.board].map((values,k)=><g key={k} transform={`translate(${170*k} 1)`}>
      {id==='untangle'?<>
        {[0,2].map(i=>{
          const a=point(n,values[i]),b=point(n,values[i+1])
          return <line key={i} x1={a.x*size} y1={a.y*size} x2={b.x*size} y2={b.y*size} stroke={k?'#359782':'#e27361'} strokeWidth="3"/>
        })}
        {values.map(slot=><circle key={slot} cx={point(n,slot).x*size} cy={point(n,slot).y*size} r="9" fill="#208773"/>)}
        <circle cx={k?100:20} cy={k?100:60} r="9" fill="none" stroke="#359782" strokeDasharray="3 2"/>
      </>:values.map((v,i)=>{
        const numeric=id==='twiddle'||id==='grid-shift'
        const fill=numeric?(v===i+1?'#c9ebdc':'#eee9ff'):id==='flip'?(v?'#ffd070':'#39445b'):['#ef8279','#ffcf6b','#89b2eb','#66c7ad'][v]
        return <g key={i} transform={`translate(${(i%n)*size} ${Math.floor(i/n)*size})`}>
          <rect x="2" y="2" width={size-4} height={size-4} rx="5" fill={fill}/>
          {numeric&&<text x={size/2} y={size/2+5} fontSize="14" textAnchor="middle" fill="#243648">{v}</text>}
        </g>
      })}
      {!k && id==='fold'&&<path d="M60 0v120" stroke="currentColor" strokeDasharray="3 3"/>}
      {!k && id==='twiddle'&&<circle cx="40" cy="40" r="8" fill="#7353ae"/>}
      {!k && id==='flip'&&<circle cx="60" cy="60" r="8" stroke="white" strokeWidth="2" fill="none"/>}
    </g>)}
  </svg>
}
