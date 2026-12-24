'use client'

import { Crown, Check, UserPlus, Swords } from 'lucide-react'
import type { PlayerInfo } from '@/hooks/useLobby'
import { useLanguage } from '@/components/language-provider'
import Image from 'next/image'
import { PlayerTag } from '@/components/ui/player-tag'
import { useState, useEffect } from 'react'
import { useAuth } from '@/components/auth-provider'
import { db } from '@/lib/firebase'
import { ref, onValue, set, remove } from 'firebase/database'
import { getFriendsList, getUserProfile, FriendData } from '@/lib/services/social-service'
import { toast } from 'sonner'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'

interface PlayerRosterProps {
  host: PlayerInfo | null
  guest: PlayerInfo | null
  roomId?: string
}

export function PlayerRoster({ host, guest, roomId }: PlayerRosterProps) {
  const { t } = useLanguage()
  const { user } = useAuth()
  
  const [friendsUnavailable, setFriendsUnavailable] = useState(false)
  const [friends, setFriends] = useState<(FriendData & { profile: any, status: string })[]>([])
  
  useEffect(() => {
    if (!user) return

    let active = true
    setFriendsUnavailable(false)
    async function loadFriends() {
      const friendsList = await getFriendsList(user!.uid)
      const enriched = await Promise.all(
        friendsList.map(async (f) => {
          const profile = await getUserProfile(f.uid)
          return { ...f, profile, status: 'offline' }
        })
      )
      
      if (!active) return
      setFriends(prev => {
        return enriched.map(newFriend => {
          const existingFriend = prev.find(p => p.uid === newFriend.uid);
          return {
            ...newFriend,
            status: existingFriend ? existingFriend.status : 'offline'
          };
        });
      });
    }

    loadFriends().catch(() => {
      if (active) {
        setFriends([])
        setFriendsUnavailable(true)
      }
    })
    return () => { active = false }
  }, [user?.uid])

  useEffect(() => {
    const unsubscribes: (() => void)[] = []
    
    friends.forEach((friend) => {
      if (!friend.uid) return
      const presenceRef = ref(db, `presence/${friend.uid}`)
      const unsub = onValue(presenceRef, (snap) => {
        const val = snap.val()
        const status = val?.status || 'offline'
        setFriends(prev => {
          const next = [...prev]
          const idx = next.findIndex(f => f.uid === friend.uid)
          if (idx !== -1 && next[idx].status !== status) {
            next[idx] = { ...next[idx], status }
          }
          return next
        })
      })
      unsubscribes.push(unsub)
    })

    return () => {
      unsubscribes.forEach(unsub => unsub())
    }
  }, [friends.map(f => f.uid).join(',')])

  const handleInvite = (targetUid: string) => {
    if (!user || !roomId) return
    const inviteRef = ref(db, `invites/${targetUid}`)
    set(inviteRef, {
      senderId: user.uid,
      senderName: user.displayName || 'Player',
      senderPhoto: user.photoURL || null,
      roomCode: roomId,
      timestamp: Date.now()
    })
    
    setTimeout(() => {
      remove(inviteRef)
    }, 60000)

    toast.success("Invite sent!")
  }

  const onlineFriends = friends.filter(f => f.status === 'online')

  return (
    <section className="flex flex-col rounded-2xl border border-border bg-card/40 p-6">
      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-card">
          <Swords className="h-4 w-4 text-foreground" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-foreground">{t('room.playerRoster')}</h2>
          <p className="text-sm text-muted-foreground">{t('room.rosterDesc')}</p>
        </div>
      </div>

      <div className="mt-8 flex flex-1 flex-col items-stretch gap-4">
        {/* Host */}
        <div className="relative flex flex-1 flex-col items-center justify-center rounded-2xl border border-border bg-card p-6 text-center transition-all">
          <span className="absolute left-4 top-4 flex items-center gap-1.5 rounded-full border border-border bg-card px-2.5 py-1 text-xs font-semibold text-foreground">
            <Crown className="h-3.5 w-3.5" />
            {t('room.host')}
          </span>
          {host ? (
            <>
              <div className="relative">
                <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-full border border-border bg-background">
                  {host.photoURL ? (
                    <Image src={host.photoURL} alt={host.displayName} width={80} height={80} className="h-full w-full object-cover" />
                  ) : (
                    <span className="text-3xl font-bold text-foreground">
                      {host.avatarInitial}
                    </span>
                  )}
                </div>
                {host.isReady && (
                  <span className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full border-2 border-background bg-primary">
                    <Check className="h-3.5 w-3.5 text-primary-foreground" strokeWidth={3} />
                  </span>
                )}
              </div>
              <p className="mt-4 text-base font-bold text-foreground">{host.displayName}</p>
              {host.equippedTags && host.equippedTags.length > 0 && (
                <div className="flex flex-wrap items-center justify-center gap-2 mt-2 mb-1">
                  {host.equippedTags.map((tag: any) => {
                    const tagId = typeof tag === 'string' ? tag : tag.id;
                    const tier = typeof tag === 'string' ? 1 : tag.tier;
                    return <PlayerTag currentTier={tier} key={tagId} tagId={tagId} />
                  })}
                </div>
              )}
              {host.isReady ? (
                <span className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1 text-xs font-semibold text-foreground">
                  <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                  {t('room.ready')}
                </span>
              ) : (
                <span className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-muted-foreground/30 bg-muted-foreground/10 px-3 py-1 text-xs font-semibold text-muted-foreground">
                  <span className="h-1.5 w-1.5 rounded-full bg-muted-foreground" />
                  {t('room.notReady')}
                </span>
              )}
            </>
          ) : (
            <div className="flex flex-col items-center opacity-50">
              <div className="flex h-20 w-20 items-center justify-center rounded-full border-2 border-dashed border-border bg-card/60">
                <UserPlus className="h-8 w-8 text-muted-foreground" />
              </div>
              <p className="mt-4 text-base font-semibold text-muted-foreground">Waiting for host...</p>
            </div>
          )}
        </div>

        {/* VS divider */}
        <div className="flex items-center justify-center">
          <span className="rounded-full border border-border bg-background px-4 py-1 text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground">
            VS
          </span>
        </div>

        {/* Guest */}
        <div className="flex flex-1 flex-col items-center justify-center rounded-2xl border-2 border-dashed border-border bg-background/40 p-6 text-center transition-all">
          {guest ? (
            <>
              <div className="relative">
                <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-full border border-border bg-background">
                  {guest.photoURL ? (
                    <Image src={guest.photoURL} alt={guest.displayName} width={80} height={80} className="h-full w-full object-cover" />
                  ) : (
                    <span className="text-3xl font-bold text-foreground">
                      {guest.avatarInitial}
                    </span>
                  )}
                </div>
                {guest.isReady && (
                  <span className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full border-2 border-background bg-primary">
                    <Check className="h-3.5 w-3.5 text-primary-foreground" strokeWidth={3} />
                  </span>
                )}
              </div>
              <p className="mt-4 text-base font-bold text-foreground">{guest.displayName}</p>
              {guest.equippedTags && guest.equippedTags.length > 0 && (
                <div className="flex flex-wrap items-center justify-center gap-2 mt-2 mb-1">
                  {guest.equippedTags.map((tag: any) => {
                    const tagId = typeof tag === 'string' ? tag : tag.id;
                    const tier = typeof tag === 'string' ? 1 : tag.tier;
                    return <PlayerTag currentTier={tier} key={tagId} tagId={tagId} />
                  })}
                </div>
              )}
              {guest.isReady ? (
                <span className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1 text-xs font-semibold text-foreground">
                  <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                  {t('room.ready')}
                </span>
              ) : (
                <span className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-muted-foreground/30 bg-muted-foreground/10 px-3 py-1 text-xs font-semibold text-muted-foreground">
                  <span className="h-1.5 w-1.5 rounded-full bg-muted-foreground" />
                  {t('room.notReady')}
                </span>
              )}
            </>
          ) : (
            <Dialog>
              <DialogTrigger className="flex flex-col items-center cursor-pointer hover:opacity-80 transition-opacity p-6 rounded-xl hover:bg-muted/50 w-full justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <div className="flex h-20 w-20 items-center justify-center rounded-full border-2 border-dashed border-border bg-card/60 mx-auto">
                  <UserPlus className="h-8 w-8 text-muted-foreground" />
                </div>
                <p className="mt-4 text-base font-semibold text-muted-foreground">{t('room.emptySlot')}</p>
                <p className="mt-1 max-w-[16rem] text-sm text-primary/80 font-medium text-pretty">
                  Click to invite friend
                </p>
              </DialogTrigger>
              <DialogContent className="sm:max-w-md bg-background border-border">
                <DialogHeader>
                  <DialogTitle>Invite Friends</DialogTitle>
                </DialogHeader>
                <div className="py-4 space-y-3">
                  {onlineFriends.length === 0 ? (
                    <p className="text-center text-sm text-muted-foreground py-6">{friendsUnavailable ? 'Could not load your friends list.' : 'No friends online right now.'}</p>
                  ) : (
                    onlineFriends.map(friend => (
                      <div key={friend.uid} className="flex items-center justify-between p-3 rounded-lg border border-border bg-card">
                        <div className="flex items-center gap-3">
                          <div className="relative">
                            <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full border border-border bg-muted">
                              {friend.profile?.photoURL ? (
                                <Image src={friend.profile.photoURL} alt={friend.profile.displayName} width={40} height={40} className="h-full w-full object-cover" />
                              ) : (
                                <span className="font-bold text-muted-foreground">
                                  {friend.profile?.displayName?.charAt(0).toUpperCase() || '?'}
                                </span>
                              )}
                            </div>
                            <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-card bg-green-500" />
                          </div>
                          <p className="font-medium">{friend.profile?.displayName || 'Unknown Player'}</p>
                        </div>
                        <Button 
                          size="sm" 
                          onClick={() => handleInvite(friend.uid)}
                          className="bg-primary text-primary-foreground hover:bg-primary/90"
                        >
                          Invite
                        </Button>
                      </div>
                    ))
                  )}
                </div>
              </DialogContent>
            </Dialog>
          )}
        </div>
      </div>
    </section>
  )
}
