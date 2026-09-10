'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/components/auth-provider'
import { generateHexaHiveLevel } from '@/lib/triangle-maze-engine'
import type { MazeLevel } from '@/lib/triangle-maze-engine'
import { TriangleMazeBoard, HexaHiveWinOverlay } from './triangle-maze-board'
import { unlockUserTag, updateHexaHiveProgress } from '@/lib/services/user-stats'
import { ArrowLeft, RotateCcw, HelpCircle, X, AlertTriangle } from 'lucide-react'
import Link from 'next/link'
import confetti from 'canvas-confetti'
import { useLanguage } from '@/components/language-provider'

// ── Tag milestone thresholds ──────────────────────────────────────────────────
//   Level → tagId to unlock when that level is first completed.

const TAG_MILESTONES: Record<number, string> = {
  10: 'worker_bee',
  20: 'nectar',
  30: 'monarch',
}

const TOTAL_LEVELS = 30

// ── Tutorial modal ────────────────────────────────────────────────────────────

function Tutorial({ onClose }: { onClose: () => void }) {
  const { t } = useLanguage()
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="relative bg-amber-950/95 border border-amber-600/40 rounded-2xl p-6 max-w-sm w-full
                      shadow-[0_0_40px_rgba(245,158,11,0.2)]">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-amber-600 hover:text-amber-300 transition-colors"
          aria-label="Close tutorial"
        >
          <X className="w-5 h-5" />
        </button>

        <h2 className="text-lg font-black text-amber-300 mb-1">{t('events.bee.event.howToPlay')}</h2>
        <p className="text-amber-500 text-xs uppercase tracking-widest mb-4">Bee Challenges</p>

        <ul className="space-y-3 text-sm text-amber-200/80">
          <li className="flex gap-2">
            <span className="mt-0.5 shrink-0">🟢</span>
            <span dangerouslySetInnerHTML={{ __html: t('events.bee.tutorial.rule1').replace('(S)', '<strong class="text-amber-300">(S)</strong>').replace('(E)', '<strong class="text-red-400">(E)</strong>') }} />
          </li>
          <li className="flex gap-2">
            <span className="mt-0.5 shrink-0">✏️</span>
            <span>{t('events.bee.tutorial.rule2')}</span>
          </li>
          <li className="flex gap-2">
            <span className="mt-0.5 shrink-0">🔢</span>
            <span>{t('events.bee.tutorial.rule3')}</span>
          </li>
          <li className="flex gap-2">
            <span className="mt-0.5 shrink-0">🚫</span>
            <span>{t('events.bee.tutorial.rule4')}</span>
          </li>
        </ul>
      </div>
    </div>
  )
}

// ── Main Event Component ──────────────────────────────────────────────────────

interface HexaHiveEventProps {
  /** Starting level number (1-based). Passed from the campaign map page. */
  startLevel: number
}

export default function HexaHiveEvent({ startLevel = 1 }: Partial<HexaHiveEventProps>) {
  const router   = useRouter()
  const { user } = useAuth()
  const { t } = useLanguage()

  const [currentLevel,  setCurrentLevel]  = useState(startLevel)
  const [levelData,     setLevelData]     = useState<MazeLevel | null>(null)
  const [boardKey,      setBoardKey]      = useState(0)       // force board remount on new level
  const [showWin,       setShowWin]       = useState(false)   // controls win overlay visibility
  const [showTutorial,  setShowTutorial]  = useState(false)
  const [unlockedTag,   setUnlockedTag]   = useState<string | null>(null)
  const [syncError,     setSyncError]     = useState<string | null>(null)



  // ── Level generation ────────────────────────────────────────────────────────

  const loadLevel = useCallback((level: number) => {
    try {
      const data = generateHexaHiveLevel(level)
      setLevelData(data)
      setShowWin(false)
      setUnlockedTag(null)
      setSyncError(null)
      setBoardKey(k => k + 1)
    } catch (err) {
      console.error('[HexaHive] Failed to generate level', level, err)
      setSyncError('Failed to generate this level. Please try restarting.')
    }
  }, [])

  useEffect(() => {
    loadLevel(currentLevel)
  }, [currentLevel, loadLevel])

  // ── Firebase sync helper ─────────────────────────────────────────────────
  //
  // Broken into three independent try/catch blocks so a failure in one step
  // (e.g. a transient network error during tag unlock) doesn't prevent the
  // others from running.

  const syncWinToFirebase = useCallback(async (level: number) => {
    if (!user) return

    // Step A — persist progress (high-water mark; never decrements)
    let newProgress = level
    try {
      newProgress = await updateHexaHiveProgress(user.uid, level)
    } catch (err) {
      console.error('[HexaHive] Step A — failed to save progress:', err)
      setSyncError('Progress could not be saved. Your internet may be offline.')
      // Do NOT return — still try to unlock tags with the locally known level.
    }

    // Step B — check tag milestones and unlock if earned
    const tagId = TAG_MILESTONES[level]
    if (tagId) {
      try {
        await unlockUserTag(user.uid, tagId)
        setUnlockedTag(tagId)
      } catch (err) {
        console.error('[HexaHive] Step B — failed to unlock tag:', tagId, err)
        setSyncError(prev =>
          prev
            ? prev + ' Tag unlock also failed.'
            : 'Tag could not be unlocked. Please try again later.',
        )
      }
    }

    // Step C — fallback tag grants for players who reach later milestones
    //          without having completed the earlier ones in this session
    //          (e.g. they already had progress saved and continue today).
    //          We attempt every tag whose milestone is ≤ newProgress.
    if (newProgress > level) {
      // They had prior progress beyond the current level — check previous milestones.
      for (const [milestoneStr, mTagId] of Object.entries(TAG_MILESTONES)) {
        const milestone = Number(milestoneStr)
        if (milestone <= newProgress && mTagId !== tagId) {
          try {
            await unlockUserTag(user.uid, mTagId)
          } catch (err) {
            // Non-critical — tag already unlocked or network issue
            console.warn('[HexaHive] Step C — could not ensure tag:', mTagId, err)
          }
        }
      }
    }
  }, [user])

  // ── Win handler called by TriangleMazeBoard after its 500 ms delay ─────────

  const handleLevelComplete = useCallback(async () => {
    // Show the win overlay
    setShowWin(true)

    // Confetti burst
    confetti({
      particleCount: 90,
      spread: 65,
      origin: { y: 0.6 },
      colors: ['#f59e0b', '#fbbf24', '#fde68a', '#d97706', '#ffffff'],
    })

    // Firebase sync (runs in parallel with the confetti / overlay render)
    await syncWinToFirebase(currentLevel)
  }, [currentLevel, syncWinToFirebase])



  // ── Navigation ──────────────────────────────────────────────────────────────

  const handleNextLevel = useCallback(() => {
    if (currentLevel < TOTAL_LEVELS) {
      setCurrentLevel(l => l + 1)
    } else {
      router.push('/events/bee-challenges')
    }
  }, [currentLevel, router])

  const handleReset = useCallback(() => {
    loadLevel(currentLevel)
  }, [currentLevel, loadLevel])

  // ── Render ──────────────────────────────────────────────────────────────────

  if (syncError && !levelData) {
    return (
      <div className="min-h-screen bg-amber-950/20 flex flex-col items-center justify-center p-4">
        <div className="bg-red-950/60 border border-red-600/40 p-4 rounded-xl text-red-300 flex flex-col items-center gap-2">
           <AlertTriangle className="w-8 h-8"/>
           <p className="font-bold">Error Loading Level</p>
           <p className="text-sm">{syncError}</p>
           <Link className="mt-4 px-4 py-2 bg-amber-600 text-white rounded-md text-sm" href="/events/bee-challenges">Back to Map</Link>
        </div>
      </div>
    )
  }

  if (!levelData) {
    return (
      <div className="min-h-screen bg-amber-950/20 flex items-center justify-center">
        <span className="text-amber-400 text-3xl animate-spin">🐝</span>
      </div>
    )
  }

  const isLastLevel = currentLevel === TOTAL_LEVELS

  return (
    <div
      className="relative min-h-screen bg-gradient-to-b from-amber-950 via-[#1a0e00] to-black
                  flex flex-col items-center overflow-hidden"
    >
      {/* Ambient honeycomb texture */}
      <div
        aria-hidden
        className="absolute inset-0 opacity-5 pointer-events-none"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='56' height='100'%3E%3Cpath d='M28 66L0 50V16L28 0l28 16v34L28 66zm0-2l26-15V18L28 2 2 18v31l26 15z' fill='%23f59e0b'/%3E%3C/svg%3E")`,
        }}
      />

      {/* ── Top bar ──────────────────────────────────────────────────────────── */}
      <div className="w-full max-w-2xl px-4 pt-6 pb-4 flex items-center justify-between z-10">
        <Link
          href="/events/bee-challenges"
          className="flex items-center gap-1.5 text-amber-500 hover:text-amber-300 transition-colors text-sm font-medium"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Map</span>
        </Link>

        <div className="flex flex-col items-center">
          <h1 className="text-sm font-black text-amber-400 uppercase tracking-widest">
            Bee Challenges
          </h1>
          <span className="text-xs text-amber-600 font-semibold">
            {t('events.bee.event.level')} {currentLevel} / {TOTAL_LEVELS}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleReset}
            className="p-1.5 rounded-full text-amber-600 hover:text-amber-400 hover:bg-amber-900/40 transition-colors"
            title="Restart level"
            aria-label="Restart level"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <button
            onClick={() => setShowTutorial(true)}
            className="p-1.5 rounded-full text-amber-600 hover:text-amber-400 hover:bg-amber-900/40 transition-colors"
            title="How to play"
            aria-label="How to play"
          >
            <HelpCircle className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* ── Progress bar ─────────────────────────────────────────────────────── */}
      <div className="w-full max-w-2xl px-4 mb-6 z-10">
        <div className="h-1 rounded-full bg-amber-950/60 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-amber-600 to-yellow-400 transition-all duration-700"
            style={{ width: `${((currentLevel - 1) / TOTAL_LEVELS) * 100}%` }}
          />
        </div>
      </div>

      {/* ── Sync error toast ─────────────────────────────────────────────────── */}
      {syncError && (
        <div className="w-full max-w-2xl px-4 mb-4 z-10">
          <div className="flex items-start gap-2 px-4 py-3 rounded-xl bg-red-950/60 border border-red-600/40 text-red-300 text-xs">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{syncError}</span>
            <button
              onClick={() => setSyncError(null)}
              className="ml-auto shrink-0 text-red-500 hover:text-red-300"
              aria-label="Dismiss"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* ── Board area ───────────────────────────────────────────────────────── */}
      <div className="relative w-full max-w-2xl flex-1 flex flex-col items-center px-4 z-10">
        <div
          className="relative w-full bg-amber-950/20 border border-amber-800/20 rounded-2xl
                      p-2 shadow-[inset_0_0_40px_rgba(0,0,0,0.5)]"
        >
          <TriangleMazeBoard
            key={boardKey}
            levelData={levelData}
            disabled={showWin}
            onLevelComplete={handleLevelComplete}
          />

          {/* Win overlay — appears after the 500 ms board delay fires */}
          {showWin && (
            <HexaHiveWinOverlay
              level={currentLevel}
              isLastLevel={isLastLevel}
              onNextLevel={handleNextLevel}
              onReset={handleReset}
              unlockedTag={unlockedTag}
            />
          )}
        </div>
      </div>

      <div className="h-12" aria-hidden />

      {/* ── Tutorial ─────────────────────────────────────────────────────────── */}
      {showTutorial && <Tutorial onClose={() => setShowTutorial(false)} />}
    </div>
  )
}
