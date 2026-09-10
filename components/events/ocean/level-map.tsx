'use client'

import { useEffect, useState } from 'react'
import { useAuth } from '@/components/auth-provider'
import { doc, onSnapshot } from 'firebase/firestore'
import { firestore } from '@/lib/firebase'
import type { UserStats } from '@/lib/services/user-stats'
import { Check, Lock, Play, ArrowLeft, Infinity } from 'lucide-react'
import Link from 'next/link'
import { cn } from '@/lib/utils'

export function LevelMap() {
  const { user, isLoading } = useAuth()
  const [progress, setProgress] = useState(0)
  
  useEffect(() => {
    if (!user) return
    const userDocRef = doc(firestore, 'users', user.uid)
    const unsubscribe = onSnapshot(userDocRef, (snap) => {
      if (snap.exists()) {
        const data = snap.data() as UserStats
        setProgress(data.event_ocean_progress || 0)
      }
    })
    return () => unsubscribe()
  }, [user])

  if (isLoading) return <div className="text-center p-8 text-cyan-400 animate-pulse">Loading Sonar...</div>
  if (!user) return <div className="text-center p-8">Please log in to participate.</div>

  const levels = Array.from({ length: 10 }, (_, i) => i + 1)

  return (
    <div className="relative w-full flex flex-col items-center">
      <div className="fixed top-6 left-6 z-50">
        <Link className="flex items-center gap-2 text-cyan-500 hover:text-cyan-300 transition-colors font-medium" href="/">
          <ArrowLeft className="w-5 h-5"/>
          <span>Back to Home</span>
        </Link>
      </div>

      <div className="flex flex-wrap justify-center gap-6 mt-16 max-w-2xl relative p-8">
        {levels.map((level) => {
          const isUnlocked = level <= progress + 1
          const isCompleted = level <= progress
          const isCurrent = level === progress + 1

          return (
            <div 
              key={level} 
              className={cn(
                "relative flex flex-col items-center justify-center w-24 h-24 rounded-full border-4 transition-all overflow-hidden group",
                isCompleted && "border-cyan-400 bg-cyan-950/30 text-cyan-200",
                isCurrent && "border-cyan-300 bg-cyan-900 animate-pulse shadow-[0_0_20px_rgba(6,182,212,0.6)] text-white",
                !isUnlocked && "border-slate-800 bg-slate-900 text-slate-500 opacity-50"
              )}
            >
              <span className="text-xl font-bold mb-1 group-hover:scale-110 transition-transform">{level}</span>
              {isCompleted && <Check className="size-5 text-cyan-400" />}
              {isCurrent && <Play className="size-5 text-white ml-1" />}
              {!isUnlocked && <Lock className="size-5" />}
              
              {isUnlocked && (
                <Link 
                  href={`/events/ocean-explorer/${level}`}
                  className="absolute inset-0 focus:outline-none focus:ring-4 focus:ring-cyan-300"
                  aria-label={`Play level ${level}`}
                />
              )}
            </div>
          )
        })}
        {/* Endless Mode Node */}
        {progress >= 10 ? (
          <Link className="flex flex-col items-center justify-center w-24 h-24 rounded-full border-4 border-fuchsia-500 bg-[#0a192f] text-fuchsia-400 hover:bg-fuchsia-950/50 hover:shadow-[0_0_25px_rgba(217,70,239,0.6)] transition-all group" href="/events/ocean-explorer/endless">
            <Infinity className="w-10 h-10 group-hover:scale-110 transition-transform"/>
            <span className="text-[10px] uppercase mt-1 font-bold">Endless</span>
          </Link>
        ) : (
          <div className="flex flex-col items-center justify-center w-24 h-24 rounded-full border-4 border-slate-700 bg-slate-900/50 text-slate-500 opacity-60 cursor-not-allowed">
            <Lock className="w-6 h-6 mb-1"/>
            <span className="text-[10px] uppercase font-bold">Locked</span>
          </div>
        )}
      </div>
    </div>
  )
}
