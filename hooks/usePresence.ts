'use client'

import { useEffect } from 'react'
import { db } from '@/lib/firebase'
import { ref, onValue, onDisconnect, set, serverTimestamp } from 'firebase/database'

/**
 * Global presence hook for the RTDB.
 * Updates presence/{userId} to { status: 'online' } when connected,
 * and sets an onDisconnect hook to update to 'offline'.
 */
export function usePresence(userId: string | undefined | null) {
  useEffect(() => {
    if (!userId) return

    const connectedRef = ref(db, '.info/connected')
    const presenceRef = ref(db, `presence/${userId}`)

    let active = true
    const unsubscribe = onValue(connectedRef, (snap) => {
      if (snap.val() === true) {
        const onDisconnectRef = onDisconnect(presenceRef)
        onDisconnectRef.set({ status: 'offline', lastChanged: serverTimestamp() })
          .then(() => {
            // Once the onDisconnect hook is successfully queued on the server,
            // we can safely set our status to online.
            if (active) return set(presenceRef, { status: 'online', lastChanged: serverTimestamp() })
          }).catch(console.error)
      }
    }, console.error)

    return () => {
      active = false
      unsubscribe()
    }
  }, [userId])
}
