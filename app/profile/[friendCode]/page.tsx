'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { useAuth } from '@/components/auth-provider'
import { ArrowLeft, Loader2, Copy, Swords, UserPlus, Clock, Trophy, Brain } from 'lucide-react'
import Link from 'next/link'
import Image from 'next/image'
import { SiteNavbar } from '@/components/site-navbar'
import { toast } from 'sonner'
import {
  getUserByFriendCode,
  sendFriendRequest,
  getFriendsList
} from '@/lib/services/social-service'
import { collection, query, where, getDocs } from 'firebase/firestore'
import { ref, onValue, set, remove, serverTimestamp } from 'firebase/database'
import { firestore, db } from '@/lib/firebase'
import type { UserStats } from '@/lib/services/user-stats'
import { SkillRadarChart } from '@/components/profile/skill-radar-chart'
import { TagInventory } from '@/components/profile/tag-inventory'
import { useLanguage } from '@/components/language-provider'

type RelationshipStatus = 'none' | 'friends' | 'pending_sent' | 'pending_received'

export default function PublicProfilePage() {
  const params = useParams()
  const router = useRouter()
  const { user, isLoading: authLoading } = useAuth()
  const { t } = useLanguage()
  
  const friendCode = (params.friendCode as string)?.toUpperCase()
  
  const [profileUser, setProfileUser] = useState<UserStats | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [relationship, setRelationship] = useState<RelationshipStatus>('none')
  const [actionLoading, setActionLoading] = useState(false)
  const [isOnline, setIsOnline] = useState(false)

  useEffect(() => {
    if (authLoading) return
    
    async function loadProfile() {
      if (!friendCode) return
      
      try {
        const foundUser = await getUserByFriendCode(friendCode)
        if (!foundUser) {
          setProfileUser(null)
          setIsLoading(false)
          return
        }

        // If it's our own profile, redirect to the personal profile page
        if (user && foundUser.uid === user.uid) {
          router.push('/profile')
          return
        }

        setProfileUser(foundUser as unknown as UserStats)
        
        // Determine relationship if logged in
        if (user) {
          // 1. Check friends
          const friendsList = await getFriendsList(user.uid)
          const isFriend = friendsList.some(f => f.uid === foundUser.uid)
          if (isFriend) {
            setRelationship('friends')
          } else {
            // 2. Check pending requests (sent or received)
            const sentQ = query(
              collection(firestore, 'friend_requests'),
              where('senderId', '==', user.uid),
              where('receiverId', '==', foundUser.uid),
              where('status', '==', 'pending')
            )
            const sentSnap = await getDocs(sentQ)
            
            if (!sentSnap.empty) {
              setRelationship('pending_sent')
            } else {
              const receivedQ = query(
                collection(firestore, 'friend_requests'),
                where('senderId', '==', foundUser.uid),
                where('receiverId', '==', user.uid),
                where('status', '==', 'pending')
              )
              const receivedSnap = await getDocs(receivedQ)
              if (!receivedSnap.empty) {
                setRelationship('pending_received')
              }
            }
          }
        }
      } catch (err) {
        console.error(err)
      } finally {
        setIsLoading(false)
      }
    }

    loadProfile()
  }, [friendCode, user, authLoading, router])

  // Presence listener for the profile user
  useEffect(() => {
    if (!profileUser) return
    const targetUid = (profileUser as any).uid
    const presenceRef = ref(db, `presence/${targetUid}`)
    const unsubscribe = onValue(presenceRef, (snap) => {
      const data = snap.val()
      setIsOnline(data?.status === 'online')
    })
    return () => unsubscribe()
  }, [profileUser])

  const handleCopyCode = () => {
    if (friendCode) {
      navigator.clipboard.writeText(friendCode)
      toast.success("Friend code copied!")
    }
  }

  const handleAddFriend = async () => {
    if (!user || !profileUser) {
      toast.error("You must be logged in to add friends.")
      return
    }
    setActionLoading(true)
    try {
      const targetUid = (profileUser as any).uid
      await sendFriendRequest(user.uid, targetUid)
      setRelationship('pending_sent')
      toast.success("Friend request sent!")
    } catch (err) {
      console.error(err)
      toast.error("Failed to send request.")
    } finally {
      setActionLoading(false)
    }
  }

  const handleChallengePvP = () => {
    if (!user || !profileUser) return
    
    const targetUid = (profileUser as any).uid
    // Generate a short unique room code
    const roomCode = Math.random().toString(36).substring(2, 8).toUpperCase()
    
    const inviteRef = ref(db, `invites/${targetUid}`)
    const roomRef = ref(db, `rooms/${roomCode}`)

    // 1. Create the room
    set(roomRef, {
      host: user.uid,
      status: 'waiting',
      timestamp: serverTimestamp()
    })

    // 2. Send the invite
    set(inviteRef, {
      senderId: user.uid,
      senderName: user.displayName || 'Player',
      senderPhoto: user.photoURL || null,
      roomCode,
      timestamp: Date.now()
    })

    // 3. Set a local timeout to expire the invite if no response after 60s
    setTimeout(() => {
      // In a real app, you might want to check if the room is still waiting
      // before deleting, but we can safely remove the invite node regardless.
      remove(inviteRef)
    }, 60000)

    // 4. Redirect challenger to the lobby
    router.push(`/lobby/${roomCode}`)
  }

  if (isLoading || authLoading) {
    return (
      <main className="min-h-screen bg-background flex flex-col">
        <SiteNavbar />
        <div className="flex flex-1 items-center justify-center">
          <Loader2 className="size-8 animate-spin text-primary" />
        </div>
      </main>
    )
  }

  if (!profileUser) {
    return (
      <main className="min-h-screen bg-background flex flex-col">
        <SiteNavbar />
        <div className="flex flex-1 flex-col items-center justify-center gap-4">
          <h1 className="text-2xl font-bold">Player Not Found</h1>
          <p className="text-muted-foreground">No player exists with the code {friendCode}.</p>
          <Link href="/profile" className="text-primary hover:underline">
            Return to your profile
          </Link>
        </div>
      </main>
    )
  }

  const displayName = (profileUser as any).displayName || 'Player'
  const avatarInitial = displayName.charAt(0).toUpperCase()
  const photoURL = (profileUser as any).photoURL

  return (
    <main className="min-h-screen bg-background">
      <SiteNavbar />
      
      <div className="mx-auto max-w-4xl px-6 py-12">
        <div className="mb-8 flex items-center gap-4">
          <button onClick={() => router.back()} className="flex items-center text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
            <ArrowLeft className="mr-1 size-4" />
            Back
          </button>
        </div>

        {/* User Info Section */}
        <section className="mb-12 flex flex-col items-center gap-6 rounded-xl border border-border bg-card p-8 text-center sm:flex-row sm:text-left shadow-sm">
          <div className="flex size-24 shrink-0 items-center justify-center rounded-full bg-primary text-4xl font-bold text-primary-foreground overflow-hidden">
            {photoURL ? (
              <Image src={photoURL} alt={displayName} width={96} height={96} className="h-full w-full object-cover" />
            ) : (
              avatarInitial
            )}
          </div>
          <div className="flex flex-1 flex-col sm:items-start">
            <h1 className="text-2xl font-bold tracking-tight text-foreground">{displayName}</h1>
            <div className="mt-2 flex items-center gap-2 bg-muted/50 px-2 py-1 rounded-md border border-border w-fit">
              <span className="text-xs font-medium text-muted-foreground">ID:</span>
              <span className="text-xs font-bold tracking-widest">{friendCode}</span>
              <button 
                onClick={handleCopyCode}
                className="ml-1 p-0.5 text-muted-foreground hover:text-foreground transition-colors"
                title="Copy ID"
              >
                <Copy className="size-3" />
              </button>
            </div>
            
            {/* Action Buttons */}
            {user && (
              <div className="mt-6 flex flex-wrap gap-3">
                {relationship === 'none' && (
                  <button 
                    onClick={handleAddFriend}
                    disabled={actionLoading}
                    className="flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50"
                  >
                    <UserPlus className="size-4" />
                    {actionLoading ? 'Sending...' : 'Add Friend'}
                  </button>
                )}
                {relationship === 'pending_sent' && (
                  <button 
                    disabled
                    className="flex items-center gap-2 rounded-md bg-muted px-4 py-2 text-sm font-medium text-muted-foreground"
                  >
                    <Clock className="size-4" />
                    Request Sent
                  </button>
                )}
                {relationship === 'pending_received' && (
                  <Link href="/profile" className="flex items-center gap-2 rounded-md bg-secondary px-4 py-2 text-sm font-medium text-secondary-foreground transition-colors hover:bg-secondary/80">
                    <Clock className="size-4" />
                    Review Pending Request
                  </Link>
                )}
                {relationship === 'friends' && (
                  <button 
                    className="flex items-center gap-2 rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700 disabled:opacity-50 disabled:bg-muted disabled:text-muted-foreground"
                    onClick={handleChallengePvP}
                    disabled={!isOnline}
                    title={!isOnline ? "User must be online to challenge" : "Challenge to PvP"}
                  >
                    <Swords className="size-4" />
                    Challenge PvP
                  </button>
                )}
              </div>
            )}
            {!user && (
              <p className="mt-4 text-sm text-muted-foreground">Log in to add this player as a friend.</p>
            )}
          </div>
        </section>

        {/* Tag Inventory Section (Read Only) */}
        {profileUser.equippedTags && profileUser.equippedTags.length > 0 && (
          <section className="mb-12">
            <h2 className="mb-4 text-lg font-semibold tracking-tight">Equipped Tags</h2>
            {/* We render a simplified read-only TagInventory, or reuse the component if it supports read-only */}
            <div className="pointer-events-none opacity-90">
              <TagInventory userId={(profileUser as any).uid} userStats={profileUser} isPublicView={true} />
            </div>
          </section>
        )}

        {/* Stats Section */}
        <section className="mb-12">
          <h2 className="mb-4 text-lg font-semibold tracking-tight">Cognitive Profile</h2>
          <div className="grid gap-6 md:grid-cols-3">
            <div className="md:col-span-1">
              <SkillRadarChart stats={profileUser} />
            </div>
            <div className="md:col-span-2 flex flex-col gap-4">
              <div className="grid gap-4 sm:grid-cols-3">
                <StatCard icon={<Trophy className="size-5 text-yellow-500" />} title={t('profile.matchesPlayed')} value={(profileUser.totalMatches || 0).toString()} />
                <StatCard icon={<Swords className="size-5 text-blue-500" />} title={t('profile.pvpWins')} value={(profileUser.pvpWins || 0).toString()} />
                <StatCard icon={<Brain className="size-5 text-purple-500" />} title={t('profile.pvpWinRate')} value={`${profileUser.totalPvpMatches ? Math.round(((profileUser.pvpWins || 0) / profileUser.totalPvpMatches) * 100) : 0}%`} />
              </div>
            </div>
          </div>
        </section>

      </div>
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
