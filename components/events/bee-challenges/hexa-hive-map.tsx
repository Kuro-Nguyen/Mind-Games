'use client'

import { useEffect, useState } from 'react'
import { useAuth } from '@/components/auth-provider'
import { doc, onSnapshot } from 'firebase/firestore'
import { firestore } from '@/lib/firebase'
import { Check, Lock, Play, ArrowLeft, Hexagon } from 'lucide-react'
import Link from 'next/link'
import { cn } from '@/lib/utils'
import type { UserStats } from '@/lib/services/user-stats'
import { useLanguage } from '@/components/language-provider'

// ── Constants ─────────────────────────────────────────────────────────────────

const TOTAL_LEVELS = 30

/** Milestone levels that award a tag on completion. */
const TAG_MILESTONES: Record<number, { id: string; icon: string; classes: string; lockedClasses: string }> = {
  10: { 
    id: 'worker_bee', 
    icon: '🐝',
    classes: 'bg-amber-100/10 border border-amber-700/40 text-amber-700',
    lockedClasses: 'border-amber-900/40 bg-amber-950/30 text-amber-700/50'
  },
  20: { 
    id: 'nectar', 
    icon: '🍯',
    classes: 'bg-gradient-to-r from-amber-500/20 to-yellow-500/20 border border-amber-400 text-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.3)] font-bold',
    lockedClasses: 'border-amber-900/40 bg-amber-950/30 text-amber-700/50'
  },
  30: { 
    id: 'monarch', 
    icon: '👑',
    classes: 'bg-black border border-yellow-400 text-yellow-400 uppercase tracking-widest shadow-[0_0_15px_rgba(250,204,21,0.5)] font-black',
    lockedClasses: 'border-amber-900/40 bg-amber-950/30 text-amber-700/50'
  },
}

// ── Honeycomb Layout ──────────────────────────────────────────────────────────
//
// We arrange 30 hexagons in rows of alternating width (5-6-5-6-5-3) to form
// a classic honeycomb.  Odd-indexed rows are offset by half a hex width to
// produce the interlocking look.
//
// Row config: [5, 6, 5, 6, 5, 3] = 30 total
const ROW_WIDTHS = [5, 6, 5, 6, 5, 3]

function buildRows(): number[][] {
  const rows: number[][] = []
  let levelCounter = 1
  for (const w of ROW_WIDTHS) {
    const row: number[] = []
    for (let i = 0; i < w; i++) {
      if (levelCounter <= TOTAL_LEVELS) row.push(levelCounter++)
    }
    rows.push(row)
  }
  return rows
}

const HONEYCOMB_ROWS = buildRows()

// ── Sub-components ────────────────────────────────────────────────────────────

interface HexCellProps {
  level: number
  isCompleted: boolean
  isCurrent: boolean
  isLocked: boolean
}

function HexCell({ level, isCompleted, isCurrent, isLocked }: HexCellProps) {
  const { t } = useLanguage()
  const milestone = TAG_MILESTONES[level]

  const hexClasses = cn(
    // Base hex shape via clip-path
    'relative flex flex-col items-center justify-center',
    'w-[64px] h-[74px] transition-all duration-300 select-none',
    'group focus-within:outline-none',
  )

  // Fill color logic
  const bgStyle = (() => {
    if (isLocked)    return 'bg-amber-950/30 border-amber-900/30'
    if (isCompleted) return 'bg-amber-600/70 border-amber-400/60 shadow-[0_0_12px_rgba(245,158,11,0.35)]'
    if (isCurrent)   return 'bg-amber-400/90 border-amber-300 shadow-[0_0_20px_rgba(251,191,36,0.7)] animate-pulse'
    return              'bg-amber-800/40 border-amber-600/40'
  })()

  const textColor = isLocked
    ? 'text-amber-900/40'
    : isCompleted
    ? 'text-amber-100'
    : isCurrent
    ? 'text-amber-950 font-extrabold'
    : 'text-amber-300'

  // Honeycomb polygon clip-path
  const hexStyle: React.CSSProperties = {
    clipPath: 'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)',
  }

  const inner = (
    <div
      style={hexStyle}
      className={cn(
        'w-full h-full flex flex-col items-center justify-center border-2',
        bgStyle,
      )}
    >
      {/* Honeycomb wax-cell texture overlay */}
      <div
        className="absolute inset-0 opacity-10 pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse at 50% 30%, rgba(255,220,80,0.6) 0%, transparent 70%)',
        }}
      />

      <span className={cn('text-sm font-bold z-10 leading-none', textColor)}>
        {level}
      </span>

      {/* Status icon */}
      <span className="z-10 mt-0.5">
        {isCompleted && <Check className="w-3.5 h-3.5 text-amber-200" />}
        {isCurrent   && <Play  className="w-3.5 h-3.5 text-amber-950 ml-0.5" />}
        {isLocked    && <Lock  className="w-3 h-3 text-amber-900/50" />}
      </span>

      {/* Milestone badge */}
      {milestone && !isLocked && (
        <span
          className="absolute -top-1 -right-1 text-[11px] z-20 drop-shadow"
          title={t(`tags.${milestone.id}.name`)}
        >
          {milestone.icon}
        </span>
      )}
    </div>
  )

  if (isLocked) {
    return <div className={hexClasses}>{inner}</div>
  }

  return (
    <Link
      href={`/events/bee-challenges/${level}`}
      className={cn(hexClasses, 'cursor-pointer hover:scale-105 active:scale-95')}
      aria-label={`Play bee-challenges level ${level}`}
    >
      {inner}
    </Link>
  )
}

// ── Main Component ────────────────────────────────────────────────────────────

export function HexaHiveMap() {
  const { t } = useLanguage()
  const { user, isLoading } = useAuth()
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    if (!user) return
    const userDocRef = doc(firestore, 'users', user.uid)
    const unsubscribe = onSnapshot(userDocRef, (snap) => {
      if (snap.exists()) {
        const data = snap.data() as UserStats & { hexa_hive_progress?: number }
        setProgress(data.hexa_hive_progress ?? 0)
      }
    })
    return () => unsubscribe()
  }, [user])

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <span className="text-amber-400 text-3xl animate-spin inline-block">🐝</span>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="text-center p-8 text-amber-400/70 text-sm">
        {t('events.bee.map.loginRequired')}
      </div>
    )
  }

  return (
    <div className="relative w-full flex flex-col items-center py-6 px-4 min-h-screen bg-[#FDF8EE]">

      {/* Back nav */}
      <div className="fixed top-6 left-6 z-50">
        <Link
          className="flex items-center gap-2 text-amber-400 hover:text-amber-200 transition-colors font-medium text-sm"
          href="/"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{t('events.bee.map.backToHome')}</span>
        </Link>
      </div>

      {/* Progress indicator */}
      <div className="mb-6 text-center">
        <p className="text-amber-300/70 text-xs uppercase tracking-widest font-semibold">
          {t('events.bee.map.progress')}
        </p>
        <p className="text-2xl font-black text-amber-400">
          {progress}
          <span className="text-amber-600 text-base font-medium"> / {TOTAL_LEVELS}</span>
        </p>

        {/* Progress bar */}
        <div className="mt-2 w-48 mx-auto h-1.5 rounded-full bg-amber-950/60 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-amber-500 to-yellow-300 transition-all duration-700"
            style={{ width: `${(progress / TOTAL_LEVELS) * 100}%` }}
          />
        </div>
      </div>

      {/* Tag milestone legend */}
      <div className="flex flex-wrap gap-3 justify-center mb-8 text-xs text-amber-400/80">
        {Object.entries(TAG_MILESTONES).map(([lvl, m]) => {
          const isUnlocked = Number(lvl) <= progress
          return (
            <span
              key={lvl}
              className={cn(
                'flex items-center gap-1 px-2 py-0.5 rounded-full border',
                isUnlocked ? m.classes : m.lockedClasses
              )}
            >
              {m.icon}
              <span>{t('events.bee.event.level')} {lvl}</span>
            </span>
          )
        })}
      </div>

      {/* Honeycomb grid */}
      <div className="flex flex-col items-center gap-0">
        {HONEYCOMB_ROWS.map((row, rowIdx) => {
          // Odd rows are indented by ~half a hex to interlock
          const isOddRow = rowIdx % 2 === 1
          return (
            <div
              key={rowIdx}
              className="flex flex-row"
              style={{
                marginLeft:  isOddRow ? '32px' : '0px',
                marginTop:   rowIdx === 0 ? '0' : '-18px', // overlap for hex interlocking
              }}
            >
              {row.map((level) => {
                const isCompleted = level <= progress
                const isCurrent  = level === progress + 1
                const isLocked   = level > progress + 1
                return (
                  <HexCell
                    key={level}
                    level={level}
                    isCompleted={isCompleted}
                    isCurrent={isCurrent}
                    isLocked={isLocked}
                  />
                )
              })}
            </div>
          )
        })}
      </div>

      {/* All-complete banner */}
      {progress >= TOTAL_LEVELS && (
        <div className="mt-10 flex flex-col items-center gap-3 animate-in fade-in zoom-in duration-500">
          <span className="text-4xl">👑</span>
          <p className="text-xl font-black text-amber-300 tracking-wide">
            {t('events.bee.map.hiveConquered')}
          </p>
          <p className="text-amber-500/70 text-sm">
            {t('events.bee.map.mastered')}
          </p>
        </div>
      )}
    </div>
  )
}
