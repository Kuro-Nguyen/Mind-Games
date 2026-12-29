'use client'

import { useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { User } from 'firebase/auth'
import { collection, query, where, onSnapshot } from 'firebase/firestore'
import { ref, onValue, remove } from 'firebase/database'
import { firestore, db } from '@/lib/firebase'
import { toast } from 'sonner'
import { getUserProfile } from '@/lib/services/social-service'

export function useGlobalNotifications(user: User | null) {
  const router = useRouter()
  // We use refs to avoid re-triggering effects when these sets change
  const notifiedFriendRequests = useRef<Set<string>>(new Set())
  const notifiedInvites = useRef<Set<string>>(new Set())

  // Firestore: Friend Requests Listener
  useEffect(() => {
    if (!user) return

    const q = query(
      collection(firestore, 'friend_requests'),
      where('receiverId', '==', user.uid),
      where('status', '==', 'pending')
    )

    let isInitialLoad = true

    const unsubscribe = onSnapshot(q, (snapshot) => {
      snapshot.docChanges().forEach(async (change) => {
        if (change.type === 'added') {
          const reqId = change.doc.id
          if (!notifiedFriendRequests.current.has(reqId)) {
            notifiedFriendRequests.current.add(reqId)
            
            // Only toast if it's not the very first load, or if you prefer to always toast
            // for pending requests on load, you can remove this check.
            if (!isInitialLoad) {
              const data = change.doc.data()
              // Fetch sender's name for a better toast experience
              const senderProfile = await getUserProfile(data.senderId)
              const senderName = (senderProfile as any)?.displayName || 'Someone'
              
              toast.info(`New friend request from ${senderName}!`, {
                action: {
                  label: 'View',
                  onClick: () => router.push('/profile')
                },
                duration: 5000
              })
            }
          }
        }
      })
      isInitialLoad = false
    })

    return () => unsubscribe()
  }, [user, router])

  // RTDB: PvP Invites Listener
  useEffect(() => {
    if (!user) return

    const invitesRef = ref(db, `invites/${user.uid}`)
    let currentToastId: string | number | null = null;
    
    const unsubscribe = onValue(invitesRef, (snapshot) => {
      const data = snapshot.val()
      
      if (data?.roomCode && Date.now() - data.timestamp < 60000) {
        const inviteId = data.roomCode 
        if (!notifiedInvites.current.has(inviteId)) {
          notifiedInvites.current.add(inviteId)
          
          currentToastId = toast(`⚔️ ${data.senderName || 'A player'} challenged you to PvP!`, {
            duration: Math.max(1000, data.timestamp + 60000 - Date.now()),
            action: {
              label: 'Accept',
              onClick: () => {
                void remove(invitesRef).catch(console.error)
                router.push(`/lobby/${data.roomCode}`)
              }
            },
            cancel: {
              label: 'Decline',
              onClick: () => {
                void remove(invitesRef).catch(console.error)
              }
            }
          })
        }
      } else {
        // Data is null. The invite was deleted by sender timeout or action.
        if (currentToastId) {
          toast.dismiss(currentToastId)
          currentToastId = null
        }
      }
    })

    return () => unsubscribe()
  }, [user, router])
}
