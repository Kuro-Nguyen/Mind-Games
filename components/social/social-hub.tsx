'use client'

import { useState, useEffect } from 'react'
import { collection, query, where, onSnapshot } from 'firebase/firestore'
import { ref, onValue, set, serverTimestamp, remove } from 'firebase/database'
import { firestore, db } from '@/lib/firebase'
import { useAuth } from '@/components/auth-provider'
import {
  getUserByFriendCode,
  sendFriendRequest,
  acceptFriendRequest,
  declineFriendRequest,
  getFriendsList,
  getUserProfile,
  FriendData
} from '@/lib/services/social-service'
import { toast } from 'sonner'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Users, Swords, Clock, Check, X, UserPlus, Search } from 'lucide-react'

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'

export function SocialHub() {
  const { user } = useAuth()
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [friendCodeInput, setFriendCodeInput] = useState('')
  const [pendingRequests, setPendingRequests] = useState<any[]>([])
  const [friendsUnavailable, setFriendsUnavailable] = useState(false)
  const [friends, setFriends] = useState<(FriendData & { profile: any, status: string })[]>([])
  const [isLoading, setIsLoading] = useState(false)

  // Listen for pending friend requests
  useEffect(() => {
    if (!user) {
      setPendingRequests([])
      return
    }

    const q = query(
      collection(firestore, 'friend_requests'),
      where('receiverId', '==', user.uid),
      where('status', '==', 'pending')
    )

    const unsubscribe = onSnapshot(q, async (snapshot) => {
      const requests = []
      for (const doc of snapshot.docs) {
        const data = doc.data()
        // Fetch sender's profile for display
        const senderProfile = await getUserProfile(data.senderId)
        requests.push({ id: doc.id, ...data, senderProfile })
      }
      setPendingRequests(requests)
    })

    return () => unsubscribe()
  }, [user])

  // Load friends list
  useEffect(() => {
    if (!user) {
      setFriends([])
      return
    }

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

  // Listen to friends' presence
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

  const handleSendRequest = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!friendCodeInput.trim() || !user) return

    setIsLoading(true)
    try {
      const foundUser = await getUserByFriendCode(friendCodeInput)
      if (!foundUser) {
        toast.error("User not found with that friend code.")
        return
      }
      
      if (foundUser.uid === user.uid) {
         toast.error("You cannot add yourself!")
         return
      }

      await sendFriendRequest(user.uid, foundUser.uid)
      toast.success("Friend request sent!")
      setFriendCodeInput('')
    } catch (err: any) {
      console.error(err)
      toast.error(err.message || "Failed to send request.")
    } finally {
      setIsLoading(false)
    }
  }

  const handleAccept = async (requestId: string, senderId: string) => {
    if (!user) return
    try {
      await acceptFriendRequest(requestId, senderId, user.uid)
      toast.success("Friend request accepted!")
      // Refresh friends list
      const friendsList = await getFriendsList(user.uid)
      const enriched = await Promise.all(
        friendsList.map(async (f) => {
          const profile = await getUserProfile(f.uid)
          return { ...f, profile, status: 'offline' }
        })
      )
      setFriends(enriched)
    } catch (err) {
      console.error(err)
      toast.error("Failed to accept request.")
    }
  }

  const handleDecline = async (requestId: string) => {
    try {
      await declineFriendRequest(requestId)
      toast.success("Friend request declined.")
    } catch (err) {
      console.error(err)
      toast.error("Failed to decline request.")
    }
  }

  const handleChallengePvP = (friendUid: string) => {
    if (!user) return
    
    // Generate a short unique room code
    const roomCode = Math.random().toString(36).substring(2, 8).toUpperCase()
    
    const inviteRef = ref(db, `invites/${friendUid}`)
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
      senderName: (user as any).displayName || 'Player',
      senderPhoto: (user as any).photoURL || null,
      roomCode,
      timestamp: Date.now()
    })

    // 3. Set a local timeout to expire the invite if no response after 60s
    setTimeout(() => {
      remove(inviteRef)
    }, 60000)

    // 4. Redirect challenger to the lobby and close sheet
    setOpen(false)
    router.push(`/lobby/${roomCode}`)
  }

  if (!user) return null

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger 
        className="relative flex size-8 items-center justify-center rounded border border-border text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
        title="Social Hub"
      >
        <Users className="size-4" />
        {pendingRequests.length > 0 && (
          <span className="absolute -top-1 -right-1 flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
          </span>
        )}
      </SheetTrigger>
      <SheetContent className="w-full sm:max-w-md flex flex-col h-full bg-background/95 backdrop-blur-md">
        <SheetHeader className="pb-4 border-b border-border text-left">
          <SheetTitle className="flex items-center gap-2">
            <Users className="size-5 text-primary" />
            Social Hub
          </SheetTitle>
          <SheetDescription>
            Manage your friends, pending requests, and send PvP challenges.
          </SheetDescription>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto py-4">
          <Tabs defaultValue="friends" className="w-full">
            <TabsList className="grid w-full grid-cols-3 mb-4">
              <TabsTrigger value="friends">Friends</TabsTrigger>
              <TabsTrigger value="requests" className="relative">
                Requests
                {pendingRequests.length > 0 && (
                  <Badge variant="destructive" className="ml-1.5 px-1 py-0 text-[10px] min-w-[1.25rem] justify-center">
                    {pendingRequests.length}
                  </Badge>
                )}
              </TabsTrigger>
              <TabsTrigger value="add">Add</TabsTrigger>
            </TabsList>

            <TabsContent value="friends" className="space-y-4 outline-none">
              {friends.length === 0 ? (
                <div className="text-center py-8 px-4 text-muted-foreground bg-muted/20 rounded-lg border border-border/50">
                  <UserPlus className="size-8 mx-auto mb-3 opacity-50" />
                  <p className="text-sm">{friendsUnavailable ? 'Could not load your friends list.' : "You haven't added any friends yet."}</p>
                </div>
              ) : (
                <div className="grid gap-2">
                  {friends.map(friend => (
                    <div key={friend.uid} className="flex items-center justify-between p-3 rounded-lg bg-card border border-border hover:border-border/80 transition-colors shadow-sm">
                      <div className="flex items-center gap-3 overflow-hidden">
                        <div className="relative shrink-0">
                          <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center font-semibold text-muted-foreground">
                            {friend.profile?.displayName?.charAt(0).toUpperCase() || '?'}
                          </div>
                          <div className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-card ${friend.status === 'online' ? 'bg-green-500' : 'bg-gray-400'}`} />
                        </div>
                        <div className="min-w-0">
                          <Link 
                            href={`/profile/${friend.profile?.friendCode || friend.uid}`} 
                            onClick={() => setOpen(false)}
                            className="font-medium hover:underline truncate block"
                          >
                            {friend.profile?.displayName || 'Unknown Player'}
                          </Link>
                          <p className="text-xs text-muted-foreground truncate">
                            {friend.status === 'online' ? 'Online' : 'Offline'}
                          </p>
                        </div>
                      </div>
                      <div className="shrink-0 ml-2">
                        {friend.status === 'online' && (
                          <Button 
                            size="sm" 
                            className="h-8 gap-1.5 bg-blue-600 hover:bg-blue-700 text-white"
                            onClick={() => handleChallengePvP(friend.uid)}
                          >
                            <Swords className="size-3.5" />
                            <span className="hidden sm:inline">Challenge</span>
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="requests" className="space-y-4 outline-none">
              {pendingRequests.length === 0 ? (
                <div className="text-center py-8 px-4 text-muted-foreground bg-muted/20 rounded-lg border border-border/50">
                  <Clock className="size-8 mx-auto mb-3 opacity-50" />
                  <p className="text-sm">No pending friend requests.</p>
                </div>
              ) : (
                <div className="grid gap-2">
                  {pendingRequests.map(req => (
                    <div key={req.id} className="flex flex-col gap-3 p-3 rounded-lg bg-card border border-border shadow-sm">
                      <div className="flex items-center gap-3">
                         <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center font-semibold text-muted-foreground shrink-0">
                            {req.senderProfile?.displayName?.charAt(0).toUpperCase() || '?'}
                          </div>
                          <div>
                            <p className="font-medium text-sm">{req.senderProfile?.displayName || 'Unknown Player'}</p>
                            <p className="text-xs text-muted-foreground">ID: {req.senderProfile?.friendCode}</p>
                          </div>
                      </div>
                      <div className="flex gap-2">
                        <Button 
                          size="sm" 
                          variant="default"
                          className="w-full bg-green-600/10 text-green-600 hover:bg-green-600/20"
                          onClick={() => handleAccept(req.id, req.senderId)}
                        >
                          <Check className="size-4 mr-1" /> Accept
                        </Button>
                        <Button 
                          size="sm"
                          variant="ghost" 
                          className="w-full text-red-500 hover:text-red-600 hover:bg-red-500/10"
                          onClick={() => handleDecline(req.id)}
                        >
                          <X className="size-4 mr-1" /> Decline
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="add" className="space-y-4 outline-none">
              <div className="p-4 rounded-lg bg-card border border-border shadow-sm">
                <p className="text-sm text-muted-foreground mb-4">
                  Enter a player's ID code to send them a friend request.
                </p>
                <form onSubmit={handleSendRequest} className="flex gap-2">
                  <div className="relative flex-1">
                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                      type="text"
                      placeholder="e.g. A8X9K2"
                      className="pl-9 bg-background uppercase placeholder:normal-case"
                      value={friendCodeInput}
                      onChange={(e) => setFriendCodeInput(e.target.value.toUpperCase())}
                      maxLength={6}
                    />
                  </div>
                  <Button 
                    type="submit" 
                    disabled={isLoading || friendCodeInput.length < 6}
                    className="shrink-0"
                  >
                    {isLoading ? 'Sending...' : 'Add'}
                  </Button>
                </form>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </SheetContent>
    </Sheet>
  )
}
