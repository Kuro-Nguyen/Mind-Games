'use client'

import { useId, type CSSProperties } from 'react'
import {
  Globe, Puzzle, Search, Map, Layers, Timer, CloudLightning, ShieldHalf, Sword, Undo2, Magnet, TrendingUp, Trophy,
  Cog, Origami, Shuffle, Spline, Sun,
  Bandage, Bolt, Bomb, Brain, BrainCircuit, Calculator, Candy, ChessKnight, Compass, Crown, Cpu, Radio, ScanEye,
  Database, DraftingCompass, Droplets, Eclipse, Eye, Flame, Flashlight, FlaskConical, Gem,
  Hexagon, Lightbulb, LockKeyhole, Medal, MoonStar, PawPrint, Route, Scale, ScrollText, Shield,
  Sigma, Skull, Sprout, Swords, TentTree, Terminal, WandSparkles, Waves, Wrench, Zap, type LucideIcon,
} from 'lucide-react'
import type { PlayerTag as TagDefinition } from '@/types/tags'
import { MythicScene } from './mythic-scene'
import { attachTagMotion } from './tag-motion'
import './prestige-tag.css'

const finishes = {
  basic:  { metal: '#a4b4ca', rank: '' },
  event:  { metal: '#ecb86c', rank: '' },
  bronze: { metal: '#e9a675', rank: 'I' },
  silver: { metal: '#c5d3ee', rank: 'II' },
  gold:   { metal: '#ffda8a', rank: 'III' },
  mythic: { metal: '#ffda8a', rank: '' },
} as const

type Finish = keyof typeof finishes

function getTagFinish(tag: TagDefinition, tier: number): Finish {
  if (tag.rarity === 'mythic') return 'mythic'
  if (tag.fixedFinish) return tag.fixedFinish
  if (tag.tiers?.length) return tier >= 3 ? 'gold' : tier === 2 ? 'silver' : 'bronze'
  return tag.rarity === 'event' ? 'event' : 'basic'
}

export function getTagAppearance(tag: TagDefinition, tier = 1) {
  const finish = getTagFinish(tag, tier)
  return { finish, rank: tag.tiers?.length ? finishes[finish].rank : '' }
}

interface Design {
  color: string
  icon?: LucideIcon
  metal?: string
  art?: string
}

const designs: Record<string, Design> = {
  snowman: { color: '#7aefff' },
  rudolph: { color: '#6effbd', art: '/tagbg/sleigh-winter.svg' },
  jack_frost: { color: '#73eeff', art: '/tagbg/ice-palace.svg', metal: '#cef4ff' },
  gingerbread: { color: '#ffab66' },
  toymaker_elf: { color: '#ffbe6b', art: '/tagbg/chimney-winter.svg' },
  santa_claus: { color: '#ff5b63', art: '/tagbg/santa-night.svg', metal: '#ffdb8c' },
  christmas_spirit: { color: '#35f3b6', art: '/tagbg/total-winter.svg', metal: '#ffdc8b' },
  first_contact: { color: '#62f2b9', icon: Radio },
  machine_breaker: { color: '#69b1ff', icon: Cpu },
  cyber_hunter: { color: '#b574ff', icon: ScanEye, art: '/tagbg/cyber-hunter.svg' },
  singularity: { color: '#ff324e', metal: '#ffc195', art: '/tagbg/singularity.svg' },
  first_solve: { color: '#77e7bd', icon: Puzzle },
  curious_mind: { color: '#8dcfff', icon: Search },
  explorer: { color: '#42d4c9', icon: Map },
  all_rounder: { color: '#aaa1ff', icon: Layers },
  quick_thinker: { color: '#ffc369', icon: Timer },
  lightning_reflex: { color: '#53dfff', icon: CloudLightning, art: '/tagbg/lightning_reflex.svg' },
  arena_rookie: { color: '#79c0fd', icon: ShieldHalf },
  duelist: { color: '#fd9071', icon: Sword },
  comeback: { color: '#4ee5b4', icon: Undo2 },
  mine_magnet: { color: '#ff6a76', icon: Magnet },
  upper_hand: { color: '#6ad9b7', icon: TrendingUp },
  dominator: { color: '#ff9961', icon: Trophy, art: '/tagbg/dominator.svg' },
  initiate: { color: '#74ca8c', icon: Sprout },
  devoted: { color: '#ff7556', icon: Flame },
  challenger: { color: '#92abe3', icon: Swords },
  gladiator: { color: '#7f9ffd', icon: Shield, art: '/tagbg/gladiator.svg' },
  grand_tour: { color: '#55e5bb', icon: Globe, art: '/tagbg/grand_tour.svg' },
  polymath: { color: '#d783e5', icon: Brain },
  veteran: { color: '#ffc05a', icon: Medal },
  tsunami: { color: '#28d6ff', icon: Waves },
  mooncake_artisan: { color: '#f2a851', icon: MoonStar },
  worker_bee: { color: '#fbb540', icon: Hexagon },
  nectar: { color: '#ffca3d', icon: Droplets },
  zombie: { color: '#7bde75', icon: Skull, art: '/tagbg/zombie-bg.png' },
  witch: { color: '#bd89ff', icon: WandSparkles, art: '/tagbg/witch-bg.png' },
  werewolf: { color: '#f8b365', icon: PawPrint, art: '/tagbg/werewolf-bg.png' },
  trick_or_treat: { color: '#ff8e42', icon: Candy, art: '/tagbg/trick_or_treat-bg.png' },
  dracula: { color: '#ff565f', icon: Eclipse, art: '/tagbg/dracula-bg.png' },
  mummy: { color: '#d6c7b6', icon: Bandage, art: '/tagbg/mummy-bg.png' },
  frankenstein: { color: '#afdc47', icon: Bolt, art: '/tagbg/frankenstein-bg.png' },
  // Tiered achievements share their icon and hue across all three ranks.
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
  sunburst: { color: '#ffb128', icon: Sun, art: '/tagbg/sunburst.svg' },
  paper_crane: { color: '#ff827e', icon: Origami, art: '/tagbg/paper_crane.svg' },
  clockwork: { color: '#aa89ff', icon: Cog, art: '/tagbg/clockwork.svg' },
  switchmaster: { color: '#5abcff', icon: Shuffle, art: '/tagbg/switchmaster.svg' },
  weaver: { color: '#3ce9bd', icon: Spline, art: '/tagbg/weaver.svg' },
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
function CrestSymbol({ id }: { id: string }) {
  switch (id) {
    case 'snowman':
      return <g>
        <circle cx="12" cy="16.7" r="6.7" fill="white"/><circle cx="12" cy="8" r="5" fill="white"/>
        <path d="M6 4h12v2H6zm2-4h8v5H8Z" fill="#273258" stroke="white" strokeWidth=".7"/>
        <path d="M6 11h12v3H6zM14 12h3v7h-3z" fill="#f9464f"/>
        <path d="M12 8l7 1-7 1Z" fill="#f38623"/>
        <path d="M10 7h.1m4 0h.1M11 16h.1m-.1 3h.1" stroke="#133043" strokeWidth="1.8" strokeLinecap="round"/>
      </g>
    case 'rudolph':
      return <g>
        <path d="M9 10 4 6 3 1m2 6L1 5m6 3V3m8 7 5-4 1-5m-2 6 4-2m-6 3V3" fill="none" stroke="#ffdf9a" strokeWidth="1.8" strokeLinecap="round"/>
        <path d="M6 14Q2 14 1 9L7 10Q12 6 17 10L23 9Q22 14 18 14C18 24 6 24 6 14Z" fill="#efb46b" stroke="#ffedad"/>
        <path d="M9 13h.1m5.8 0h.1" stroke="#321618" strokeWidth="2.4" strokeLinecap="round"/>
        <circle cx="12" cy="19" r="3.7" fill="#ff2636" stroke="white" strokeWidth="1.3"/>
      </g>
    case 'gingerbread':
      return <g>
        <path d="M9 9a4.5 4.5 0 1 1 6 0l5-1q5 2 1 5l-5 1 3 5c2 4-3 5-5 3l-2-4-2 4c-2 2-7 1-5-3l3-5-5-1q-4-3 1-5Z" stroke="white" strokeWidth="1.45" fill="#dc833b"/>
        <path d="M10 5h.1m3.8 0h.1" stroke="#452235" strokeWidth="1.6" strokeLinecap="round"/>
        <path d="M10 7q2 1.7 4 0M5 9l-.6 3m14.6-3 .6 3M6 18l3 2m9-2-3 2" fill="none" stroke="white" strokeWidth="1.4"/>
        <circle cx="12" cy="12" r="1.7" fill="#d70e31"/><circle cx="12" cy="15.5" r="1.4" fill="#096339"/>
      </g>
    case 'toymaker_elf':
      return <g>
        <path d="M5 14Q6 0 20 2Q13 6 20 14Z" fill="#39bf86" stroke="#d5ffad" strokeWidth="1.4"/>
        <path d="M4 12h16v4H4z" fill="#ff4855"/><circle cx="20" cy="3" r="2.5" fill="#ffe88f"/>
        <path d="M6 16H18L23 13Q23 18 18 19Q12 27 6 19Q1 18 1 13Z" fill="#ffdfad"/>
        <path d="M9 18h.1m5.9 0h.1" stroke="#482831" strokeWidth="2" strokeLinecap="round"/>
      </g>
    case 'jack_frost':
      return <g stroke="#e4fcff" strokeWidth="1.9" strokeLinecap="round" fill="none">
        {[0,60,120,180,240,300].map(angle => <path key={angle} transform={'rotate('+angle+' 12 12)'} d="M12 1v11M9 3l3 3 3-3"/>)}
        <path d="m12 6 5 6-5 6-5-6Z" fill="#51d6ff"/>
      </g>
    case 'santa_claus':
      return <g>
        <path d="M4 11Q4-4 22 5L18 7 19 11Z" fill="#f33143" stroke="#ffbab2"/>
        <circle cx="21" cy="6" r="2.8" fill="white"/>
        <path d="M3 9H20V13H3ZM3 14Q12 18 21 14Q20 22 12 24Q4 22 3 14Z" fill="white"/>
        <ellipse cx="12" cy="14" rx="7" ry="3" fill="#ffbf8d"/>
        <path d="M9 13h.1m5.9 0h.1" stroke="#36232c" strokeWidth="2" strokeLinecap="round"/>
        <path d="M5 17q7-5 14 0-5 4-7 0-2 4-7 0" fill="white"/><circle cx="12" cy="15" r="1.8" fill="#f27465"/>
      </g>
    case 'christmas_spirit':
      return <path d="m12 0 1 2 2.5.4-1.8 1.8.5 2.3L12 5.4 9.8 6.5l.5-2.3-1.8-1.8L11 2ZM12 7l5.6 5h-2.4l4.8 4h-3l5 4.4h-8V24h-4v-3.6H2L7 16H4l4.8-4H6.4Z"/>
    case 'singularity':
      return <g><circle cx="12" cy="12" r="5" /><ellipse cx="12" cy="12" rx="11" ry="5.5" transform="rotate(-32 12 12)" stroke="currentColor" strokeWidth="2" fill="none" /><path d="m15 2 2 2-3 2zm-6 20-2-2 3-2z"/></g>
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
      {finish === 'mythic' || ['snowman', 'rudolph', 'gingerbread', 'toymaker_elf'].includes(id) ? (
        <svg className="prestige-symbol" viewBox="0 0 24 24" fill="currentColor">
          <CrestSymbol id={id} />
        </svg>
      ) : <Icon className="prestige-symbol" strokeWidth={2.35} />}
    </span>
  )
}

interface PrestigeTagProps {
  tagId: string
  label: string
  finish: Finish
  rank?: typeof finishes[Finish]['rank']
  unlocked?: boolean
  className?: string
}

export function PrestigeTag({ tagId, label, finish, rank, unlocked = true, className }: PrestigeTagProps) {
  const design = designs[tagId] ?? { color: '#65cfff' }
  const { metal } = finishes[finish]
  const matte = finish === 'basic' || finish === 'event' || finish === 'bronze'
  const art = finish === 'gold' && designs[tagId]
    ? design.art ?? `/tagbg/${tagId}-bg.png`
    : finish === 'event' || finish === 'mythic' ? design.art : undefined
  const style = {
    '--hue': design.color,
    '--metal': design.metal ?? metal,
    '--art': art ? `url("${art}")` : 'none',
  } as CSSProperties

  return (
    <span
      key={finish}
      className={`prestige-tag ${className ?? ''}`}
      ref={unlocked && !matte ? attachTagMotion : undefined}
      data-matte={matte || undefined}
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
            {!matte && <span className="prestige-light" />}
          </span>
        </span>
        <Crest id={tagId} finish={finish} icon={design.icon} />
        <span className="prestige-title">{label}</span>
        {rank && <span className="prestige-rank">{rank}</span>}
        {finish === 'mythic' && <span className="prestige-finial" aria-hidden="true"><i /></span>}
        {(finish === 'mythic' || finish === 'gold') && <span className="prestige-glint" aria-hidden="true" />}
        {!unlocked && <LockKeyhole className="prestige-lock" aria-hidden="true" />}
      </span>
    </span>
  )
}
