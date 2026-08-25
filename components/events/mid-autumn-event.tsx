'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/components/auth-provider'
import { MID_AUTUMN_LEVELS } from '@/lib/events/mid-autumn'
import { MidAutumnBoard } from './mid-autumn-board'
import { processGameCompletion } from '@/lib/services/achievement-service'
import { Button } from '@/components/ui/button'
import { RotateCcw, Trophy, ArrowRight, Home, ArrowUp, ArrowDown, ArrowLeft } from 'lucide-react'
import confetti from 'canvas-confetti'
import { useLanguage } from '@/components/language-provider'

export function MidAutumnEvent() {
  const router = useRouter()
  const { user } = useAuth()
  const { t } = useLanguage()
  const [currentLevelIndex, setCurrentLevelIndex] = useState(0)
  const [grid, setGrid] = useState<string[]>([])
  const [isWin, setIsWin] = useState(false)
  const [unlockedTags, setUnlockedTags] = useState<string[]>([])

  const currentLevel = MID_AUTUMN_LEVELS[currentLevelIndex]

  // Initialize or reset the level
  const resetLevel = useCallback(() => {
    setGrid([...currentLevel.grid])
    setIsWin(false)
  }, [currentLevel])

  useEffect(() => {
    resetLevel()
  }, [resetLevel])

  const checkWinCondition = (currentGrid: string[]) => {
    // If there are no '$' (crate not on target), the level is won
    return !currentGrid.some(row => row.includes('$'))
  }

  const handleMove = (direction: string) => {
    if (isWin) return

    setGrid(prevGrid => {
      let py = -1, px = -1
      for (let y = 0; y < prevGrid.length; y++) {
        for (let x = 0; x < prevGrid[y].length; x++) {
          if (prevGrid[y][x] === '@' || prevGrid[y][x] === '+') {
            py = y
            px = x
            break
          }
        }
        if (py !== -1) break
      }

      if (py === -1) return prevGrid // Should not happen

      let dy = 0, dx = 0
      if (direction === 'up') dy = -1
      else if (direction === 'down') dy = 1
      else if (direction === 'left') dx = -1
      else if (direction === 'right') dx = 1

      const ny = py + dy
      const nx = px + dx

      // Out of bounds check
      if (ny < 0 || ny >= prevGrid.length || nx < 0 || nx >= prevGrid[0].length) return prevGrid

      const nextCell = prevGrid[ny][nx]
      if (nextCell === '#') return prevGrid // Wall

      const newGrid = [...prevGrid].map(row => row.split(''))

      const updateCell = (y: number, x: number, char: string) => {
        newGrid[y][x] = char
      }

      const getCell = (y: number, x: number) => newGrid[y][x]

      const isTarget = (char: string) => char === '.' || char === '+' || char === '*'

      if (nextCell === ' ' || nextCell === '.') {
        // Move player
        updateCell(ny, nx, nextCell === '.' ? '+' : '@')
        const currentCellWasTarget = getCell(py, px) === '+'
        updateCell(py, px, currentCellWasTarget ? '.' : ' ')
      } else if (nextCell === '$' || nextCell === '*') {
        // Push crate
        const nny = ny + dy
        const nnx = nx + dx

        if (nny < 0 || nny >= prevGrid.length || nnx < 0 || nnx >= prevGrid[0].length) return prevGrid

        const beyondNextCell = getCell(nny, nnx)
        if (beyondNextCell === ' ' || beyondNextCell === '.') {
          // Move crate
          updateCell(nny, nnx, beyondNextCell === '.' ? '*' : '$')
          
          // Move player
          const nextCellWasTarget = nextCell === '*'
          updateCell(ny, nx, nextCellWasTarget ? '+' : '@')
          
          // Clear current player cell
          const currentCellWasTarget = getCell(py, px) === '+'
          updateCell(py, px, currentCellWasTarget ? '.' : ' ')
        } else {
          // Cannot push crate
          return prevGrid
        }
      }

      const stringGrid = newGrid.map(row => row.join(''))
      
      if (checkWinCondition(stringGrid)) {
        setIsWin(true)
      }

      return stringGrid
    })
  }

  // Handle Level Win Side-Effects
  useEffect(() => {
    if (isWin && currentLevelIndex === MID_AUTUMN_LEVELS.length - 1 && user) {
      const duration = 3000;
      const end = Date.now() + duration;

      const frame = () => {
        confetti({
          particleCount: 5,
          angle: 60,
          spread: 55,
          origin: { x: 0 },
          colors: ['#f59e0b', '#d97706', '#b45309'] // Amber/Orange mooncake colors
        });
        confetti({
          particleCount: 5,
          angle: 120,
          spread: 55,
          origin: { x: 1 },
          colors: ['#f59e0b', '#d97706', '#b45309']
        });

        if (Date.now() < end) {
          requestAnimationFrame(frame);
        }
      };
      frame();

      // Grand finale
      processGameCompletion({
        userId: user.uid,
        gameId: 'event_mid_autumn',
        mode: 'solo',
        isWin: true
      }).then((res) => {
        if (res.newlyUnlockedTags.length > 0) {
          setUnlockedTags(res.newlyUnlockedTags)
          // Fire event so UI elements can react
          window.dispatchEvent(
            new CustomEvent('achievements-unlocked', { detail: res.newlyUnlockedTags })
          )
        }
      }).catch(console.error)
    }
  }, [isWin, currentLevelIndex, user])

  const handleNextLevel = () => {
    if (currentLevelIndex < MID_AUTUMN_LEVELS.length - 1) {
      setCurrentLevelIndex(prev => prev + 1)
    }
  }

  const handleReturnHome = () => {
    // Force a full page reload to ensure Firebase auth state and unlocked tags are fully synchronized
    window.location.href = '/profile'
  }

  return (
    <div className="flex flex-col items-center max-w-2xl mx-auto w-full px-4 relative">
      <div className="mb-6 text-center">
        <h1 className="text-3xl font-bold text-amber-500 mb-2 drop-shadow-sm">
          {t('event.midAutumn.title')}
        </h1>
        <p className="text-muted-foreground font-medium">
          {t('event.midAutumn.level')} {currentLevelIndex + 1} / {MID_AUTUMN_LEVELS.length}
        </p>
      </div>

      <div className="bg-card border border-border shadow-md rounded-2xl p-4 w-full relative overflow-hidden">
        <MidAutumnBoard grid={grid} onMove={handleMove} />
        
        {/* Restart Button */}
        {!isWin && (
          <div className="mt-6 flex justify-center">
            <Button variant="outline" onClick={resetLevel} className="gap-2">
              <RotateCcw className="w-4 h-4" />
              {t('event.midAutumn.restartLevel')}
            </Button>
          </div>
        )}

        {/* Mobile D-Pad (Hidden on screens sm and larger) */}
        {!isWin && (
          <div className="mt-8 flex flex-col items-center sm:hidden pb-4">
            <div className="grid grid-cols-3 gap-2 w-40">
              <div /> {/* Empty top-left */}
              <Button className="w-12 h-12 p-0 bg-amber-50 border-amber-200 active:bg-amber-200" onClick={() => handleMove('up')} variant="outline">
                <ArrowUp className="w-6 h-6 text-amber-800"/>
              </Button>
              <div /> {/* Empty top-right */}

              <Button className="w-12 h-12 p-0 bg-amber-50 border-amber-200 active:bg-amber-200" onClick={() => handleMove('left')} variant="outline">
                <ArrowLeft className="w-6 h-6 text-amber-800"/>
              </Button>
              <Button className="w-12 h-12 p-0 bg-amber-50 border-amber-200 active:bg-amber-200" onClick={() => handleMove('down')} variant="outline">
                <ArrowDown className="w-6 h-6 text-amber-800"/>
              </Button>
              <Button className="w-12 h-12 p-0 bg-amber-50 border-amber-200 active:bg-amber-200" onClick={() => handleMove('right')} variant="outline">
                <ArrowRight className="w-6 h-6 text-amber-800"/>
              </Button>
            </div>
          </div>
        )}

        {/* Win Overlay */}
        {isWin && (
          <div className="absolute inset-0 bg-background/80 backdrop-blur-sm flex items-center justify-center z-50 animate-in fade-in zoom-in duration-300">
            <div className="w-80 shadow-2xl border-amber-500/50 bg-card text-card-foreground rounded-xl border">
              <div className="flex flex-col space-y-1.5 p-6 text-center pb-2">
                <div className="mx-auto w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center mb-4 border-2 border-amber-500">
                  <Trophy className="w-8 h-8 text-amber-500" />
                </div>
                <h3 className="font-semibold leading-none tracking-tight text-2xl text-amber-500">{t('event.midAutumn.completed')}</h3>
                <p className="text-sm text-muted-foreground text-base text-foreground mt-2">
                  {t('event.midAutumn.completedDesc')}
                </p>
              </div>
              <div className="p-6 pt-0 flex flex-col gap-4 mt-2">
                {currentLevelIndex < MID_AUTUMN_LEVELS.length - 1 ? (
                  <Button onClick={handleNextLevel} className="w-full gap-2 bg-amber-500 hover:bg-amber-600 text-white">
                    {t('event.midAutumn.nextLevel')}
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                ) : (
                  <>
                    {unlockedTags.length > 0 && (
                      <div className="text-center p-3 bg-amber-50 rounded-lg border border-amber-200 mb-2">
                        <p className="text-sm font-semibold text-amber-700 mb-1">{t('event.midAutumn.newAchievement')}</p>
                        <p className="text-lg font-bold text-amber-900">{t('tags.mooncakeArtisan.name')}</p>
                      </div>
                    )}
                    <Button onClick={handleReturnHome} className="w-full gap-2 bg-amber-500 hover:bg-amber-600 text-white">
                      <Home className="w-4 h-4" />
                      {t('event.midAutumn.returnProfile')}
                    </Button>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
