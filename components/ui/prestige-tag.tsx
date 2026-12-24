'use client'

import { useId, type CSSProperties } from 'react'
import {
  Bomb, BrainCircuit, Calculator, ChessKnight, Compass, Crown, Database, DraftingCompass,
  Eye, Flashlight, FlaskConical, Gem, Lightbulb, Route, Scale, ScrollText, Sigma, TentTree,
  Terminal, Wrench, Zap, type LucideIcon,
} from 'lucide-react'
import { MythicScene } from './mythic-scene'
import { attachTagMotion } from './tag-motion'
import './prestige-tag.css'

type Finish = 'silver' | 'gold' | 'mythic'

interface Design {
  color: string
  icon?: LucideIcon
  metal?: string
  art?: string
}

// Six mastery attributes and fourteen game achievements use the original Tier III artwork.
const designs: Record<string, Design> = {
  tactician: { color: '#79adf7', icon: ChessKnight },
  speed_demon: { color: '#ff7936', icon: Zap, art: '/tagbg/speeddemon-bg.png' },
  visionary: { color: '#39ddae', icon: Eye },
  navigator: { color: '#ad77ff', icon: Compass },
  algorithm: { color: '#29d5ed', icon: Sigma },
  databank: { color: '#91b5d1', icon: Database },
  sudoku_mind: { color: '#858aff', icon: BrainCircuit },
  deminer: { color: '#ff5356', icon: Bomb },
  light_up_illuminator: { color: '#ffd451', icon: Lightbulb },
  chemistry: { color: '#9fe14d', icon: FlaskConical },
  architect: { color: '#44adff', icon: DraftingCompass },
  scout_troop: { color: '#40d996', icon: TentTree },
  nobility: { color: '#f16da5', icon: Crown },
  mathematician: { color: '#42e2fc', icon: Calculator },
  equilibrium: { color: '#de82ff', icon: Scale },
  pathfinder: { color: '#60bddf', icon: Route },
  cryptographer: { color: '#e6b04e', icon: ScrollText },
  hacker: { color: '#3bfc95', icon: Terminal },
  plumber: { color: '#79cbf6', icon: Wrench },
  survivor: { color: '#ff833e', icon: Flashlight },
  unstoppable: { color: '#ff485c', metal: '#ffc873' },
  flawless: { color: '#d08eff', metal: '#f9d1ff' },
  pioneer: { color: '#527dff', metal: '#c5deff' },
  leviatan: { color: '#17e3bb', metal: '#82ffdf' },
  kraken: { color: '#9564ff', metal: '#c6b6ff' },
  abyss_king: { color: '#00c9fa', metal: '#ffd182', art: '/abyss-king-bg.png' },
  jack_o_lantern: { color: '#ff7818', metal: '#ffaf5d', art: '/tagbg/jack_o_lantern-bg.png' },
  monarch: { color: '#ffbb21', metal: '#ffda75', art: '/tagbg/hive_monarch-bg.png' },
}

// Drawn at 24 units so the motifs also read at lobby size.
function MythicSymbol({ id }: { id: string }) {
  switch (id) {
    case 'unstoppable':
      return <path d="M2 5 8 10 12 2 16 10 22 5 19 17H5ZM5 19H19V21H5Z" />
    case 'flawless':
      return <path fillRule="evenodd" d="M1 9 6 3H18L23 9 12 22ZM5 8H8L10 5H7ZM10 8H14L12 5ZM16 8H19L17 5H14ZM5 10 10 17 8 10ZM10 10 12 17 14 10ZM16 10 14 17 19 10Z" />
    case 'pioneer':
      return <path fillRule="evenodd" d="M12 0 15 9 24 12 15 15 12 24 9 15 0 12 9 9ZM12 8 8 12 12 16 16 12ZM4 4 9 6 6 9ZM20 4 18 9 15 6ZM20 20 15 18 18 15ZM4 20 6 15 9 18Z" />
    case 'leviatan':
      return <path fillRule="evenodd" d="M3 12Q1 5 12 2L10 5 20 3 18 7 23 11 18 15 16 12 11 11Q8 14 14 16 21 19 19 22 15 19 9 20 0 18 6 11ZM14 7 17 8 15 10Z" />
    case 'kraken':
      return (
        <>
          <path fillRule="evenodd" d="M5 9Q5 2 12 2T19 9L17 15H7ZM7 9Q8 14 11 11ZM17 9Q16 14 13 11Z" />
          <path d="M8 14C4 13 7 21 2 16M11 14Q11 22 7 20M13 14Q13 22 17 20M16 14C20 13 17 21 22 16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" fill="none" />
        </>
      )
    case 'abyss_king':
      return <path d="M12 0 16 7H13.5V13Q19 12 19 7H17L21 2 23 8H21Q21 14 13.5 16L14 22 12 24 10 22 10.5 16Q3 14 3 8H1L3 2 7 7H5Q5 12 10.5 13V7H8Z" />
    case 'jack_o_lantern':
      return <path fillRule="evenodd" d="M10 6 9 2 13 1 13 6C26 1 26 23 14 21H10C-2 23-2 1 10 6ZM4 13 10 12 7 9ZM20 13 14 12 17 9ZM5 15 9 19H15L19 15 14 16V15H10V16Z" />
    case 'monarch':
      return <path d="M9 7 7 2 12 5 17 2 15 7ZM8 11Q2 2 1 11 1 16 8 14ZM16 11Q22 2 23 11 23 16 16 14ZM9 9H15V12H9ZM8 14H16V17H8ZM9 19H15L12 23Z" />
    default:
      return <path d="M12 1 21 12 12 23 3 12Z" />
  }
}

function Crest({ id, finish, icon: Icon = Gem }: { id: string; finish: Finish; icon?: LucideIcon }) {
  const key = useId()
  return (
    <span className="prestige-crest" aria-hidden="true">
      <svg className="prestige-jewel" viewBox="0 0 48 48">
        <defs>
          <linearGradient id={key + 'rim'} x2="0.28" y2="1">
            <stop stopColor="white" />
            <stop offset=".27" stopColor="var(--metal)" />
            <stop offset=".5" stopColor="var(--shade)" />
            <stop offset=".72" stopColor="var(--metal)" />
            <stop offset="1" stopColor="var(--shade)" />
          </linearGradient>
          <radialGradient id={key + 'stone'} cy=".96" r=".95">
            <stop stopColor="var(--hue)" />
            <stop offset=".65" stopColor="var(--ink)" />
            <stop offset="1" stopColor="var(--mid)" />
          </radialGradient>
        </defs>
        <path d="M24 1 40 7 47 23 41 38 24 47 7 38 1 23 8 7Z" fill={`url(#${key}rim)`} stroke="var(--shade)" />
        <path d="M24 4 38 9 44 23 38 36 24 43 10 36 4 23 10 9Z" fill={`url(#${key}stone)`} stroke="var(--ink)" strokeWidth="1.5" />
        <path d="M5 23 11 10 24 5 15 14ZM24 5 37 10 39 19Z" fill="white" opacity=".28" />
        <path d="M5 23 11 35 24 42 14 29ZM43 23 37 35 24 42 34 29Z" fill="var(--hue)" opacity=".48" />
        <path d="M11 35 24 42 37 35 24 38Z" fill="white" opacity=".5" />
        <path d="M8 7 24 1 40 7 24 3Z" fill="white" opacity=".78" />
      </svg>
      {finish === 'mythic' ? (
        <svg className="prestige-symbol" viewBox="0 0 24 24" fill="currentColor">
          <MythicSymbol id={id} />
        </svg>
      ) : <Icon className="prestige-symbol" strokeWidth={2.35} />}
    </span>
  )
}

interface PrestigeTagProps {
  tagId: string
  label: string
  finish: Finish
  unlocked?: boolean
  className?: string
}

export function PrestigeTag({ tagId, label, finish, unlocked = true, className }: PrestigeTagProps) {
  const design = designs[tagId] ?? { color: '#65cfff' }
  const art = design.art ?? (finish === 'gold' && designs[tagId] ? `/tagbg/${tagId}-bg.png` : undefined)
  const style = {
    '--hue': design.color,
    '--metal': design.metal ?? (finish === 'gold' ? '#ffda8a' : '#c5d3ee'),
    '--art': art && finish !== 'silver' ? `url("${art}")` : 'none',
  } as CSSProperties

  return (
    <span
      key={finish}
      className={`prestige-tag ${className ?? ''}`}
      ref={unlocked ? attachTagMotion : undefined}
      data-finish={finish}
      data-tag={tagId}
      data-locked={!unlocked || undefined}
      style={style}
    >
      <span className="prestige-plate">
        <span className="prestige-frame" aria-hidden="true">
          <span className="prestige-enamel">
            {finish === 'mythic' && unlocked && (
              <span className="mythic-scene">
                <MythicScene id={tagId} />
              </span>
            )}
            <span className="prestige-light" />
          </span>
        </span>
        <Crest id={tagId} finish={finish} icon={design.icon} />
        <span className="prestige-title">{label}</span>
        {finish === 'mythic' ? (
          <span className="prestige-finial" aria-hidden="true"><i /></span>
        ) : (
          <span className="prestige-rank">{finish === 'silver' ? 'II' : 'III'}</span>
        )}
        <span className="prestige-glint" aria-hidden="true" />
      </span>
    </span>
  )
}
