import { useId } from 'react'
import { bots, type BotId } from '@/lib/bots/roster'

export function BotAvatar({ id, size = 110 }: { id: BotId, size?: number }) {
  const prefix = useId().replace(/:/g, '')
  const fill = (name: string) => 'url(#' + prefix + name + ')'
  const { color } = bots[id]
  const alpha = id === 'alphamind', rachael = id === 'rachael', nemo = id === 'nemo'
  const glow = { nemo: '#79ffce', micky: '#6bdcff', rachael: '#edacff', alphamind: '#ff575c' }[id]
  const chassis = alpha ? 'M19 46 29 30 60 20 91 30 101 46 94 76 78 90H42L26 76Z'
    : rachael ? 'M18 56Q18 26 60 23Q102 26 102 56L96 73Q91 87 60 90Q29 87 24 73Z'
    : 'M17 58Q17 25 48 25H72Q103 25 103 58Q103 89 71 89H49Q17 89 17 58Z'
  return <svg className="bot-avatar" width={size} height={size} viewBox="0 0 120 116" aria-hidden="true">
    <defs>
      <linearGradient id={prefix + 'shell'} x2=".25" y2="1">
        <stop stopColor={alpha ? '#6a7088' : '#fff'}/><stop offset=".5" stopColor={alpha ? '#353746' : '#edf3fa'}/>
        <stop offset="1" stopColor={alpha ? '#111424' : '#a3afc8'}/>
      </linearGradient>
      <linearGradient id={prefix + 'trim'} x2=".4" y2="1">
        <stop stopColor={glow}/><stop offset=".55" stopColor={color}/><stop offset="1" stopColor="#192340"/>
      </linearGradient>
      <radialGradient id={prefix + 'glass'} cy=".18" r=".85">
        <stop stopColor="#39465e"/><stop offset=".75" stopColor="#111628"/><stop offset="1" stopColor="#070f1c"/>
      </radialGradient>
    </defs>
    <ellipse cx="60" cy="108" rx="34" ry="4" fill="#22364c" opacity=".13"/>
    <g className="bot-float" stroke="#192238" strokeWidth="2" strokeLinejoin="round">
      <path d="M25 101Q29 81 60 81T95 101Q61 114 25 101" fill={fill('trim')}/>
      <path d="M36 89Q60 81 84 89L77 105Q60 109 43 105Z" fill={fill('shell')}/>
      <path d="M54 96H66L60 102Z" stroke="none" fill={color}/>
      {nemo && <g><path d="M60 28V17" strokeWidth="4"/><path d="M60 20Q43 21 44 7Q61 7 60 20M60 20Q61 5 77 6Q77 20 60 20" fill={fill('trim')}/></g>}
      {rachael && <ellipse cx="60" cy="15" rx="26" ry="6" fill="none" stroke={color} strokeWidth="3.5" transform="rotate(-9 60 15)"/>}
      {[false,true].map(side => <g key={String(side)} transform={side ? 'translate(120) scale(-1 1)' : ''}>
        {alpha && <path d="M14 11 41 31 24 56Z" fill={fill('trim')}/>}
        {id === 'micky' && <><path d="M23 43 16 17" strokeWidth="4"/><circle cx="16" cy="16" r="5" fill={glow}/></>}
        {rachael && <path d="M8 33 32 51 15 84 9 68Z" fill={fill('trim')}/>}
        <rect x="9" y="45" width="20" height="28" rx="9" fill={fill('trim')}/>
        <path d="M13 54v9" stroke={glow} strokeLinecap="round"/>
      </g>)}
      <path d={chassis} fill={fill('shell')}/>
      <path d="M29 39Q56 18 89 36" fill="none" stroke="white" strokeOpacity={alpha ? '.18' : '.8'} strokeWidth="3"/>
      <path d={alpha ? 'M27 46 60 50 93 46 86 72 72 80H48L34 72Z' : 'M26 59Q26 40 48 40H72Q94 40 94 59T72 79H48Q26 79 26 59'} fill={fill('glass')} strokeWidth="3" stroke={fill('trim')}/>
      <g stroke={glow} strokeWidth="5" strokeLinecap="round" fill="none">
        {nemo ? <path d="M39 59Q44 48 49 59M71 59Q76 48 81 59M55 66Q60 72 65 66" strokeWidth="3.6"/> :
         alpha ? <path d="M37 55 51 60M83 55 69 60"/> :
         rachael ? <path d="M37 53 44 57V62M83 53 76 57V62M57 68Q61 69 65 65" strokeWidth="4"/> :
         <path d="M44 54V62M76 54V62M56 67H64"/>}
      </g>
      {nemo && <path d="M37 66h6m34 0h6" stroke="#ff9a9c" strokeWidth="3" strokeLinecap="round"/>}
      {(alpha || rachael) && <path d="M60 29 66 36 60 43 54 36Z" stroke={color} fill={glow}/>}
      <path d="M34 49Q50 42 76 44L40 52Z" fill="white" opacity=".09" stroke="none"/>
    </g>
  </svg>
}
