'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/components/auth-provider'
import { generateHexaHiveLevel } from '@/lib/triangle-maze-engine'
import type { MazeLevel } from '@/lib/triangle-maze-engine'
import { TriangleMazeBoard } from './triangle-maze-board'
import { updateHexaHiveProgress } from '@/lib/services/user-stats'
import { AlertTriangle, X } from 'lucide-react'
import { EventResult, EventShell } from '../event-shell'
import { campaigns, rewardAt } from '../campaigns'
import confetti from 'canvas-confetti'
import { useLanguage } from '@/components/language-provider'

const TOTAL_LEVELS = campaigns.bee.total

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

  const syncWinToFirebase = useCallback(async (level: number) => {
    if (!user) return
    try {
      await updateHexaHiveProgress(user.uid, level)
      setSyncError(null)
      setUnlockedTag(rewardAt('bee', level) ?? null)
    } catch {
      setSyncError('Progress could not be saved. Please reconnect and retry.')
    }
  }, [user])

  // ── Win handler called by TriangleMazeBoard after its 500 ms delay ─────────

  const handleLevelComplete = useCallback(async () => {
    // Show the win overlay
    setShowWin(true)

    // Confetti burst
    confetti({
      disableForReducedMotion: true,
      particleCount: 46,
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

  return (
    <EventShell id="bee" level={currentLevel}>
      <section className="event-play">
        <p className="game-hint">{t('events.ui.beeHint')}</p>
        {syncError && (
          <div role="alert" className="bee-error">
            <AlertTriangle size={17} />
            {syncError}
            {showWin && <button onClick={() => void syncWinToFirebase(currentLevel)}>{t('events.ui.retry')}</button>}
            {levelData ? (
              <button aria-label={t('events.ui.close')} onClick={() => setSyncError(null)}><X size={18} /></button>
            ) : <button onClick={handleReset}>{t('events.ui.retry')}</button>}
          </div>
        )}
        {levelData ? (
          <TriangleMazeBoard key={boardKey} levelData={levelData} disabled={showWin}
            onLevelComplete={handleLevelComplete} />
        ) : !syncError && <p>{t('common.loading')}</p>}
        {showWin && (
          <EventResult id="bee" level={currentLevel} replay={handleReset}
            next={handleNextLevel} reward={unlockedTag} />
        )}
      </section>
    </EventShell>
  )
}
