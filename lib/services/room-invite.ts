import type { User } from 'firebase/auth'
import { ref, set, serverTimestamp } from 'firebase/database'
import { db } from '@/lib/firebase'

export async function sendRoomInvite(user: User, target: string, existing?: string) {
  const roomCode = existing ?? crypto.randomUUID().replaceAll('-', '').slice(0, 6).toUpperCase()
  if (!existing) {
    await set(ref(db, 'rooms/' + roomCode), {
      metadata: {
        hostId: user.uid, status: 'waiting', gameType: 'sudoku', timeLimit: 600,
        format: 'Best of 1', selectedGames: ['sudoku'], difficulty: 'Medium', createdAt: serverTimestamp(),
      },
    })
  }
  await set(ref(db, 'invites/' + target), {
    roomCode, senderId: user.uid, senderName: user.displayName || 'Player',
    senderPhoto: user.photoURL || null, timestamp: serverTimestamp(),
  })
  return roomCode
}
