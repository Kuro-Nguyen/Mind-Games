'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/components/auth-provider'
import { Brain, Trophy, Timer, Swords, ArrowLeft, Loader2, Edit3, Copy } from 'lucide-react'
import Link from 'next/link'
import Image from 'next/image'
import { SiteNavbar } from '@/components/site-navbar'
import { doc, onSnapshot } from 'firebase/firestore'
import { firestore } from '@/lib/firebase'
import type { UserStats } from '@/lib/services/user-stats'

import { SkillRadarChart } from '@/components/profile/skill-radar-chart'
import { EditProfileModal } from '@/components/profile/edit-profile-modal'
import { TagInventory } from '@/components/profile/tag-inventory'
import { useLanguage } from '@/components/language-provider'
import { toast } from 'sonner'

export default function ProfilePage() {
  const { user, isLoading, reloadUser } = useAuth()
  const router = useRouter()
  const [editModalOpen, setEditModalOpen] = useState(false)
  const [userStats, setUserStats] = useState<UserStats | null>(null)
  const { t } = useLanguage()

  useEffect(() => {
    if (!isLoading && !user) {
      router.push('/')
    }
  }, [user, isLoading, router])

  useEffect(() => {
    if (!user) return
    const userDocRef = doc(firestore, 'users', user.uid)
    const unsubscribe = onSnapshot(userDocRef, (snap) => {
      if (snap.exists()) {
        const data = snap.data() as UserStats
        const userProfile: UserStats = {
          ...data,
          unlockedTags: data.unlockedTags || [],
          equippedTags: data.equippedTags || [],
          stats: data.stats || { totalGamesPlayed: 0, pvpWins: 0 },
        }
        setUserStats(userProfile)
      } else {
        setUserStats(null)
      }
    })
    return () => unsubscribe()
  }, [user])

  if (isLoading || !user) {
    return (
      <main className="min-h-screen bg-background flex flex-col">
        <SiteNavbar />
        <div className="flex flex-1 items-center justify-center">
          <Loader2 className="size-8 animate-spin text-primary" />
        </div>
      </main>
    )
  }

  const displayName = user.displayName || user.email?.split('@')[0] || 'Player'
  const avatarInitial = displayName.charAt(0).toUpperCase()

  const matchesPlayed = userStats?.totalMatches || 0
  const pvpWinRate = userStats?.totalPvpMatches 
    ? Math.round((userStats.pvpWins / userStats.totalPvpMatches) * 100) 
    : 0
  
  const recentMatches = userStats?.recentMatches || []

  const handleCopyCode = () => {
    if (userStats?.friendCode) {
      navigator.clipboard.writeText(userStats.friendCode)
      toast.success("Friend code copied!")
    }
  }

  return (
    <main className="min-h-screen bg-background">
      <SiteNavbar />
      
      <div className="mx-auto max-w-4xl px-6 py-12">
        <div className="mb-8 flex items-center gap-4">
          <Link href="/" className="flex items-center text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
            <ArrowLeft className="mr-1 size-4" />
            {t('profile.backToHome')}
          </Link>
        </div>

        {/* User Info Section */}
        <section className="mb-12 flex flex-col items-center gap-6 rounded-xl border border-border bg-card p-8 text-center sm:flex-row sm:text-left shadow-sm">
          <div className="flex size-24 shrink-0 items-center justify-center rounded-full bg-primary text-4xl font-bold text-primary-foreground overflow-hidden">
            {user.photoURL ? (
              <Image src={user.photoURL} alt={displayName} width={96} height={96} className="h-full w-full object-cover" />
            ) : (
              avatarInitial
            )}
          </div>
          <div className="flex flex-1 flex-col sm:items-start">
            <h1 className="text-2xl font-bold tracking-tight text-foreground">{displayName}</h1>
            <p className="text-sm text-muted-foreground mt-1">{user.email}</p>
            {userStats?.friendCode && (
              <div className="mt-2 flex items-center gap-2 bg-muted/50 px-2 py-1 rounded-md border border-border w-fit">
                <span className="text-xs font-medium text-muted-foreground">ID:</span>
                <span className="text-xs font-bold tracking-widest">{userStats.friendCode}</span>
                <button 
                  onClick={handleCopyCode}
                  className="ml-1 p-0.5 text-muted-foreground hover:text-foreground transition-colors"
                  title="Copy ID"
                >
                  <Copy className="size-3" />
                </button>
              </div>
            )}
            <button 
              className="mt-4 flex items-center gap-2 rounded-md bg-secondary px-4 py-2 text-sm font-medium text-secondary-foreground transition-colors hover:bg-secondary/80 w-fit"
              onClick={() => setEditModalOpen(true)}
            >
              <Edit3 className="size-4" />
              {t('profile.editProfile')}
            </button>
          </div>
        </section>

        {/* Tag Inventory Section */}
        <section className="-mx-3 mb-12 sm:mx-0">
          {userStats && <TagInventory key={user.uid} userId={user.uid} userStats={userStats} />}
        </section>

        {/* Stats Section */}
        <section className="mb-12">
          <h2 className="mb-4 text-lg font-semibold tracking-tight">{t('profile.gameStats')}</h2>
          <div className="grid gap-6 md:grid-cols-3">
            <div className="md:col-span-1">
              <SkillRadarChart stats={userStats || undefined} />
            </div>
            <div className="md:col-span-2 flex flex-col gap-4">
              <div className="grid gap-4 sm:grid-cols-3">
                <StatCard icon={<Trophy className="size-5 text-yellow-500" />} title={t('profile.matchesPlayed')} value={matchesPlayed.toString()} />
                <StatCard icon={<Swords className="size-5 text-blue-500" />} title={t('profile.pvpWins')} value={(userStats?.pvpWins || 0).toString()} />
                <StatCard icon={<Brain className="size-5 text-purple-500" />} title={t('profile.pvpWinRate')} value={`${pvpWinRate}%`} />
              </div>
            </div>
          </div>
        </section>

        {/* Match History Section */}
        <section>
          <h2 className="mb-4 text-lg font-semibold tracking-tight">{t('profile.recentMatches')}</h2>
          <div className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-border bg-muted/50">
                  <tr>
                    <th className="p-4 font-medium text-muted-foreground">{t('profile.table.game')}</th>
                    <th className="p-4 font-medium text-muted-foreground">{t('profile.table.mode')}</th>
                    <th className="p-4 font-medium text-muted-foreground">{t('profile.table.result')}</th>
                    <th className="p-4 font-medium text-muted-foreground">{t('profile.table.opponent')}</th>
                    <th className="p-4 font-medium text-muted-foreground">{t('profile.table.date')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {recentMatches.length === 0 && (
                    <tr>
                      <td colSpan={5} className="p-8 text-center text-muted-foreground">
                        {t('profile.noMatches')}
                      </td>
                    </tr>
                  )}
                  {recentMatches.map((match, i) => (
                    <tr key={match.id || i} className="transition-colors hover:bg-muted/30">
                      <td className="p-4 font-medium text-foreground">{match.game}</td>
                      <td className="p-4 text-muted-foreground">{match.mode}</td>
                      <td className="p-4">
                        <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${match.result === 'Win' ? 'bg-green-500/10 text-green-500' : 'bg-red-500/10 text-red-500'}`}>
                          {match.result}
                        </span>
                      </td>
                      <td className="p-4 text-muted-foreground">{match.opponent}</td>
                      <td className="p-4 text-muted-foreground">{match.date}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* Friend Management Section Removed - Moved to Global Social Hub */}
      </div>

      <EditProfileModal 
        open={editModalOpen} 
        user={user} 
        onClose={() => setEditModalOpen(false)} 
        onSuccess={() => reloadUser()}
      />

      <footer className="border-t border-border mt-12">
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-2 px-6 py-8 text-xs text-muted-foreground sm:flex-row">
          <p>Mind Games — a distraction-free arena for logic.</p>
          <p className="font-mono text-[10px]">Focus mode · v1.0</p>
        </div>
      </footer>
    </main>
  )
}

function StatCard({ icon, title, value }: { icon: React.ReactNode, title: string, value: string }) {
  return (
    <div className="flex items-center gap-4 rounded-xl border border-border bg-card p-4 shadow-sm">
      <div className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-muted">
        {icon}
      </div>
      <div>
        <p className="text-xs font-medium text-muted-foreground">{title}</p>
        <p className="text-xl font-bold tracking-tight text-foreground">{value}</p>
      </div>
    </div>
  )
}
