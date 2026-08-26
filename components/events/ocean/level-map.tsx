'use client'

import { useEffect, useState } from 'react'
import { useAuth } from '@/components/auth-provider'
import { doc, onSnapshot } from 'firebase/firestore'
import { firestore } from '@/lib/firebase'
import type { UserStats } from '@/lib/services/user-stats'
import { Check, Lock, Play } from 'lucide-react'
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
    <div className="flex flex-col items-center gap-6">
      <div className="flex flex-wrap justify-center gap-6 max-w-3xl relative p-8">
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
      </div>
    </div>
  )
}
