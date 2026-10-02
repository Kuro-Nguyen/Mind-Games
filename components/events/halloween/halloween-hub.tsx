'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/components/auth-provider'
import { firestore } from '@/lib/firebase'
import { doc, onSnapshot } from 'firebase/firestore'
import type { UserStats } from '@/lib/services/user-stats'
import { 
  Ghost, 
  FlaskConical, 
  TreePine, 
  Puzzle, 
  Crown, 
  Link, 
  Lock, 
  Unlock,
  Play,
  Loader2
} from 'lucide-react'
import { useLanguage } from '@/components/language-provider'

const SPOOKY_GAMES = [
  {
    id: 'light-up',
    title: 'Haunted Graveyard',
    original: 'Light Up',
    icon: Ghost,
    statKey: 'lightup',
    tagReward: 'Zombie',
    color: 'text-green-500',
    bg: 'bg-green-500/10'
  },
  {
    id: 'water-sort',
    title: "Witch's Brew",
    original: 'Water Sort',
    icon: FlaskConical,
    statKey: 'watersort',
    tagReward: 'Witch',
    color: 'text-purple-500',
    bg: 'bg-purple-500/10'
  },
  {
    id: 'tents-and-trees',
    title: 'Werewolf Woods',
    original: 'Tents & Trees',
    icon: TreePine,
    statKey: 'tents',
    tagReward: 'Werewolf',
    color: 'text-amber-700',
    bg: 'bg-amber-700/10'
  },
  {
    id: 'glyph-match',
    title: 'Trick or Treat',
    original: 'Glyph Match',
    icon: Puzzle,
    statKey: 'glyph',
    tagReward: 'Trick or Treat',
    color: 'text-orange-500',
    bg: 'bg-orange-500/10'
  },
  {
    id: 'queens',
    title: "Vampire's Castle",
    original: 'Queens',
    icon: Crown,
    statKey: 'queens',
    tagReward: 'Dracula',
    color: 'text-red-600',
    bg: 'bg-red-600/10'
  },
  {
    id: 'bridges',
    title: "Mummy's Tomb",
    original: 'Bridges',
    icon: Link,
    statKey: 'bridges',
    tagReward: 'Mummy',
    color: 'text-yellow-600',
    bg: 'bg-yellow-600/10'
  }
]

export function HalloweenHub() {
  const { user, isLoading: isAuthLoading } = useAuth()
  const router = useRouter()
  const { t } = useLanguage()
  const [stats, setStats] = useState<UserStats | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (!user) {
      setIsLoading(false)
      return
    }

    const unsub = onSnapshot(doc(firestore, 'users', user.uid), (snap) => {
      if (snap.exists()) {
        setStats(snap.data() as UserStats)
      }
      setIsLoading(false)
    })

    return () => unsub()
  }, [user])

  if (isAuthLoading || isLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="animate-spin size-8 text-primary" />
      </div>
    )
  }

  const spookyProgress = stats?.spookyProgress || { lightup: 0, watersort: 0, tents: 0, glyph: 0, queens: 0, bridges: 0 }
  
  let completedCount = 0
  SPOOKY_GAMES.forEach(game => {
    if ((spookyProgress[game.statKey as keyof typeof spookyProgress] || 0) >= 10) {
      completedCount++
    }
  })

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      {/* Header */}
      <div className="text-center space-y-4">
        <h1 className="text-4xl md:text-5xl font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-br from-orange-400 to-purple-600">
          Spooky Mode Event
        </h1>
        <p className="text-muted-foreground max-w-2xl mx-auto">
          Play these classic games with a Halloween twist! Win 10 times in any game's Spooky Mode to unlock its exclusive Halloween tag. Collect them all to unlock the ultimate Halloween rewards!
        </p>
      </div>

      {/* Master Progress */}
      <div className="rounded-xl border border-orange-500/30 bg-black/40 backdrop-blur-sm p-6 flex flex-col md:flex-row items-center gap-6">
        <div className="flex-1 space-y-2">
          <div className="flex justify-between items-end">
            <h3 className="font-bold text-lg text-orange-400">Master Progress</h3>
            <span className="font-mono text-sm text-orange-400/80">{completedCount} / 6 Tags</span>
          </div>
          <div className="h-4 w-full rounded-full bg-slate-900 overflow-hidden relative border border-slate-800">
            <div 
              className="absolute left-0 top-0 bottom-0 bg-gradient-to-r from-orange-500 to-purple-500 transition-all duration-500"
              style={{ width: `${(completedCount / 6) * 100}%` }}
            />
          </div>
          <div className="flex justify-between text-xs text-muted-foreground pt-1">
            <span className={completedCount >= 3 ? 'text-purple-400 font-bold' : ''}>
              3/6: Frankenstein Tag {completedCount >= 3 && '✓'}
            </span>
            <span className={completedCount >= 6 ? 'text-orange-400 font-bold' : ''}>
              6/6: Jack-o'-lantern Tag {completedCount >= 6 && '✓'}
            </span>
          </div>
        </div>
      </div>

      {/* Game Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {SPOOKY_GAMES.map(game => {
          const progress = spookyProgress[game.statKey as keyof typeof spookyProgress] || 0
          const isUnlocked = progress >= 10
          const Icon = game.icon

          return (
            <div key={game.id} className="group relative flex flex-col rounded-xl border border-border bg-card overflow-hidden transition-all hover:border-orange-500/50 hover:shadow-[0_0_20px_rgba(249,115,22,0.1)]">
              <div className="p-5 flex-1 space-y-4">
                <div className="flex items-start justify-between">
                  <div className={`p-3 rounded-lg ${game.bg} ${game.color}`}>
                    <Icon className="size-6" />
                  </div>
                  {isUnlocked ? (
                    <div className="flex items-center gap-1 text-xs font-medium text-green-500 bg-green-500/10 px-2 py-1 rounded-full">
                      <Unlock className="size-3" /> Unlocked
                    </div>
                  ) : (
                    <div className="flex items-center gap-1 text-xs font-medium text-muted-foreground bg-muted px-2 py-1 rounded-full">
                      <Lock className="size-3" /> Locked
                    </div>
                  )}
                </div>

                <div>
                  <h3 className="font-bold text-lg">{game.title}</h3>
                  <p className="text-sm text-muted-foreground">Original: {game.original}</p>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Reward: <strong>{game.tagReward}</strong></span>
                    <span className="font-mono text-muted-foreground">{Math.min(progress, 10)}/10</span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-slate-900 overflow-hidden">
                    <div 
                      className={`h-full transition-all duration-500 ${isUnlocked ? 'bg-green-500' : 'bg-orange-500'}`}
                      style={{ width: `${Math.min((progress / 10) * 100, 100)}%` }}
                    />
                  </div>
                </div>
              </div>

              <div className="p-4 border-t border-border bg-muted/30">
                <button
                  onClick={() => router.push(`/solo/${game.id}?mode=spooky`)}
                  className="w-full flex items-center justify-center gap-2 rounded-lg bg-orange-600 hover:bg-orange-500 text-white px-4 py-2 text-sm font-medium transition-colors"
                >
                  <Play className="size-4" />
                  Play Spooky Mode
                </button>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
