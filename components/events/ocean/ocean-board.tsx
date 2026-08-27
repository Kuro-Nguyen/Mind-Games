'use client'

import { useRouter } from 'next/navigation'
import { useOceanEngine } from '@/hooks/useOceanEngine'
import { OceanLevelConfig } from '@/lib/ocean-explorer-levels'
import { Fish, RotateCcw, Undo2, HelpCircle } from 'lucide-react'
import { useRef, useEffect, useState } from 'react'
import { OceanTutorial } from '@/components/events/ocean/ocean-tutorial'
import { useAuth } from '@/components/auth-provider'
import { updateOceanProgress } from '@/lib/services/user-stats'
export function OceanBoard({ levelConfig, onComplete, isEndless }: { levelConfig: OceanLevelConfig, onComplete?: () => void, isEndless?: boolean }) {
  const {
    board,
    history,
    isLevelComplete,
    startDrawing,
    continueDrawing,
    stopDrawing,
    undo,
    reset
  } = useOceanEngine({ levelConfig })
  
  const router = useRouter()
  const { user } = useAuth()
  const [showTutorial, setShowTutorial] = useState(false)

  const boardRef = useRef<HTMLDivElement>(null)
  const lastCellRef = useRef<{r: number, c: number} | null>(null)
  const hasCompletedRef = useRef(false)

  useEffect(() => {
    if (isLevelComplete && !hasCompletedRef.current) {
      hasCompletedRef.current = true;
      if (onComplete) onComplete();
      if (user && !isEndless) {
        updateOceanProgress(user.uid, levelConfig.level).catch(console.error)
      }
    }
  }, [isLevelComplete, levelConfig.level, user, isEndless, onComplete])
  
  if (!board || board.length === 0) {
    return <div className="text-cyan-500 flex justify-center p-8 animate-pulse">Loading abyss...</div>;
  }

  const getCenter = (row: number, col: number) => {
    const size = levelConfig.size
    const x = ((col + 0.5) / size) * 100
    const y = ((row + 0.5) / size) * 100
    return { x, y }
  }

  const renderPathSegments = () => {
    const size = levelConfig.size
    const lines = []
    
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const cell = board[r][c]
        if (!cell.fishId || cell.order === undefined) continue

        const center = getCenter(r, c)
        
        // Check right
        if (c < size - 1) {
          const rightCell = board[r][c + 1];
          if (rightCell.fishId === cell.fishId && rightCell.order !== undefined) {
            if (Math.abs(cell.order - rightCell.order) === 1) {
              const next = getCenter(r, c + 1)
              lines.push(
                <line 
                  key={`${r},${c}-right`}
                  x1={`${center.x}%`} y1={`${center.y}%`}
                  x2={`${next.x}%`} y2={`${next.y}%`}
                  stroke="#22d3ee" strokeWidth="8" strokeLinecap="round"
                  className="drop-shadow-[0_0_8px_rgba(34,211,238,0.8)]"
                />
              )
            }
          }
        }
        // Check down
        if (r < size - 1) {
          const downCell = board[r + 1][c];
          if (downCell.fishId === cell.fishId && downCell.order !== undefined) {
            if (Math.abs(cell.order - downCell.order) === 1) {
              const next = getCenter(r + 1, c)
              lines.push(
                <line 
                  key={`${r},${c}-down`}
                  x1={`${center.x}%`} y1={`${center.y}%`}
                  x2={`${next.x}%`} y2={`${next.y}%`}
                  stroke="#22d3ee" strokeWidth="8" strokeLinecap="round"
                  className="drop-shadow-[0_0_8px_rgba(34,211,238,0.8)]"
                />
              )
            }
          }
        }
      }
    }
    return lines
  }

  const handlePointerDown = (e: React.PointerEvent) => {
    e.preventDefault()
    const { r, c } = getCellFromEvent(e)
    if (r !== -1 && c !== -1) {
      startDrawing(r, c)
      lastCellRef.current = { r, c }
      e.currentTarget.setPointerCapture(e.pointerId)
    }
  }

  const handlePointerMove = (e: React.PointerEvent) => {
    if (e.buttons !== 1) return 
    const { r, c } = getCellFromEvent(e)

    if (r !== -1 && c !== -1) {
      if (lastCellRef.current) {
        let currR = lastCellRef.current.r;
        let currC = lastCellRef.current.c;

        // Auto-fill missing cells using Manhattan pathing
        // Prevent infinite loops with a max step safeguard
        let steps = 0;
        while ((currR !== r || currC !== c) && steps < 20) {
          if (Math.abs(r - currR) > Math.abs(c - currC)) {
            currR += r > currR ? 1 : -1;
          } else {
            currC += c > currC ? 1 : -1;
          }
          continueDrawing(currR, currC);
          steps++;
        }
      } else {
        continueDrawing(r, c);
      }
      lastCellRef.current = { r, c }; // Update last seen cell
    }
  }

  const handlePointerUp = (e: React.PointerEvent) => {
    stopDrawing()
    lastCellRef.current = null
    e.currentTarget.releasePointerCapture(e.pointerId)
  }

  const getCellFromEvent = (e: React.PointerEvent) => {
    if (!boardRef.current) return { r: -1, c: -1 }
    const rect = boardRef.current.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    
    if (x < 0 || y < 0 || x >= rect.width || y >= rect.height) {
      return { r: -1, c: -1 }
    }
    
    const c = Math.floor((x / rect.width) * levelConfig.size)
    const r = Math.floor((y / rect.height) * levelConfig.size)
    
    return { r, c }
  }

  return (
    <div className="flex flex-col items-center gap-8 select-none w-full">
      <div 
        ref={boardRef}
        className="relative bg-[#0a192f] border-2 border-slate-700/50 rounded-xl shadow-2xl touch-none shrink-0"
        style={{
          width: `min(92vw, 60vh, 550px)`,
          aspectRatio: '1 / 1',
          display: 'grid',
          gridTemplateColumns: `repeat(${levelConfig.size}, 1fr)`,
          gridTemplateRows: `repeat(${levelConfig.size}, 1fr)`
        }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
      >
        <svg className="absolute inset-0 w-full h-full pointer-events-none z-10">
          {renderPathSegments()}
        </svg>

        {board.map((row, r) => 
          row.map((cell, c) => (
            <div 
              key={`${r}-${c}`}
              className="border border-slate-800/40 flex items-center justify-center relative z-20"
            >
              {cell.type === 'fish' && (
                <div className="rounded-full bg-cyan-950/80 p-2 shadow-[0_0_15px_rgba(34,211,238,0.3)]">
                  <Fish className="size-6 text-cyan-400" />
                </div>
              )}
              {cell.type === 'port' && (() => {
                const portConfig = levelConfig.ports.find(p => p.row === r && p.col === c);
                if (!portConfig) return null;
                
                let portClasses = "border-cyan-700 text-cyan-400 shadow-[inset_0_0_10px_rgba(0,0,0,0.8)]";
                
                if (cell.fishId) {
                  // Count the length of this path
                  let pathLength = 0;
                  for (let br = 0; br < levelConfig.size; br++) {
                    for (let bc = 0; bc < levelConfig.size; bc++) {
                      if (board[br][bc].fishId === cell.fishId) {
                        pathLength++;
                      }
                    }
                  }
                  
                  if (pathLength === portConfig.targetLength) {
                    portClasses = "border-green-500 text-green-400 shadow-[0_0_15px_rgba(34,197,94,0.6)]";
                  } else {
                    portClasses = "border-red-500 text-red-400 shadow-[0_0_15px_rgba(239,68,68,0.6)]";
                  }
                }
                
                return (
                  <div className={`flex flex-col items-center justify-center w-[70%] h-[70%] rounded-full border-4 bg-[#0f172a] z-30 transition-all duration-300 ${portClasses}`}>
                    <span className="text-sm font-black">
                      {portConfig.targetLength}
                    </span>
                  </div>
                );
              })()}
            </div>
          ))
        )}
        
        {isLevelComplete && !isEndless && (
          <div 
            className="absolute inset-0 bg-slate-950/80 z-40 flex items-center justify-center backdrop-blur-sm animate-in fade-in duration-500"
            onPointerDown={(e) => e.stopPropagation()}
          >
            <div className="bg-[#0f172a] border-2 border-cyan-500 rounded-2xl p-10 text-center shadow-[0_0_40px_rgba(34,211,238,0.4)]">
              <h2 className="text-4xl font-black text-cyan-400 mb-3 tracking-wide uppercase">Depth Cleared!</h2>
              <p className="text-slate-300 text-lg">Target path established.</p>
              
              {levelConfig.level === 5 && (
                <div className="mt-4 p-3 bg-blue-900/40 border border-blue-500/50 rounded-lg animate-pulse">
                  <p className="text-blue-300 font-semibold text-sm uppercase tracking-wider">New Title Tag Unlocked!</p>
                  <p className="text-blue-400 font-black text-xl drop-shadow-[0_0_10px_rgba(96,165,250,0.8)]">TSUNAMI</p>
                </div>
              )}
              {levelConfig.level === 10 && (
                <div className="mt-4 p-3 bg-yellow-900/40 border border-yellow-500/50 rounded-lg animate-pulse">
                  <p className="text-yellow-300 font-semibold text-sm uppercase tracking-wider">Ultimate Title Tag Unlocked!</p>
                  <p className="text-yellow-400 font-black text-xl drop-shadow-[0_0_10px_rgba(250,204,21,0.8)]">LEVIATHAN</p>
                </div>
              )}

              <div className="mt-8 flex flex-col items-center gap-4">
                {levelConfig.level < 10 ? (
                  <button 
                    onClick={() => router.push(`/events/ocean-explorer/${levelConfig.level + 1}`)}
                    className="px-8 py-3 rounded-full bg-cyan-600 text-white font-bold tracking-wide hover:bg-cyan-500 hover:shadow-[0_0_20px_rgba(34,211,238,0.6)] transition-all uppercase"
                  >
                    Descend Deeper
                  </button>
                ) : (
                  <button 
                    onClick={() => router.push('/events/ocean-explorer')}
                    className="px-8 py-3 rounded-full bg-yellow-500 text-slate-900 font-bold tracking-wide hover:bg-yellow-400 hover:shadow-[0_0_20px_rgba(234,179,8,0.6)] transition-all uppercase"
                  >
                    Claim Leviathan
                  </button>
                )}

                <button 
                  onClick={() => router.push('/events/ocean-explorer')}
                  className="text-cyan-400/60 hover:text-cyan-300 text-sm font-medium transition-colors"
                >
                  Return to Map
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="flex gap-4">
        <button 
          onClick={undo}
          disabled={history.length <= 1 || isLevelComplete}
          className="flex items-center gap-2 px-6 py-3 rounded-xl font-semibold bg-slate-900/50 border border-slate-700 text-slate-300 hover:bg-slate-800 hover:text-cyan-400 hover:border-cyan-500/50 disabled:opacity-50 transition-all"
        >
          <Undo2 className="size-5" />
          Undo
        </button>
        <button 
          onClick={reset}
          className="flex items-center gap-2 px-6 py-3 rounded-xl font-semibold bg-slate-900/50 border border-slate-700 text-slate-300 hover:bg-slate-800 hover:text-cyan-400 hover:border-cyan-500/50 transition-all"
        >
          <RotateCcw className="size-5" />
          Reset
        </button>
        <button 
          onClick={() => setShowTutorial(true)}
          className="flex items-center gap-2 px-6 py-3 rounded-xl font-semibold bg-slate-900/50 border border-slate-700 text-slate-300 hover:bg-slate-800 hover:text-cyan-400 hover:border-cyan-500/50 transition-all"
        >
          <HelpCircle className="size-5" />
          Tutorial
        </button>
      </div>

      {showTutorial && <OceanTutorial onClose={() => setShowTutorial(false)} />}
    </div>
  )
}
