import {
  collection,
  doc,
  getDocs,
  getDoc,
  query,
  limit,
  where,
  setDoc,
  serverTimestamp,
  updateDoc,
  writeBatch
} from 'firebase/firestore'
import { firestore } from '@/lib/firebase'

export interface FriendRequest {
  id?: string
  senderId: string
  receiverId: string
  status: 'pending' | 'accepted' | 'declined'
  timestamp: any
}

export interface FriendData {
  uid: string
  addedAt: any
}

/**
 * Finds a user by their unique friend code.
 * @param code The 6-character friend code
 * @returns The user data and UID, or null if not found
 */
export async function getUserByFriendCode(code: string) {
  if (!code) return null
  
  const q = query(
    collection(firestore, 'users'),
    where('friendCode', '==', code.toUpperCase()), limit(1)
  )
  const snap = await getDocs(q)
  if (snap.empty) return null

  const userDoc = snap.docs[0]
  return { ...userDoc.data(), uid: userDoc.id }
}

/**
 * Retrieves basic profile information for a given UID.
 * @param uid The user's UID
 */
export async function getUserProfile(uid: string) {
  if (!uid) return null
  const snap = await getDoc(doc(firestore, 'users', uid))
  if (snap.exists()) {
    return { ...snap.data(), uid }
  }
  return null
}

/**
 * Sends a friend request to another user.
 * @param senderId The UID of the sender
 * @param receiverId The UID of the receiver
 */
export async function sendFriendRequest(senderId: string, receiverId: string) {
  if (!senderId || !receiverId || senderId === receiverId) {
    throw new Error('Invalid sender or receiver ID')
  }

  const requestRef = doc(collection(firestore, 'friend_requests'))
  const requestData: FriendRequest = {
    senderId,
    receiverId,
    status: 'pending',
    timestamp: serverTimestamp()
  }

  await setDoc(requestRef, requestData)
  return requestRef.id
}

/**
 * Accepts a pending friend request and creates reciprocal friend documents.
 * @param requestId The ID of the friend request document
 * @param senderId The UID of the player who sent the request
 * @param receiverId The UID of the player who received the request
 */
export async function acceptFriendRequest(requestId: string, senderId: string, receiverId: string) {
  if (!requestId || !senderId || !receiverId) {
    throw new Error('Missing parameters to accept friend request')
  }

  const batch = writeBatch(firestore)

  // 1. Mark the request as accepted
  const requestRef = doc(firestore, 'friend_requests', requestId)
  batch.update(requestRef, { status: 'accepted' })

  // 2. Add receiver to sender's friends list
  const senderFriendRef = doc(firestore, 'users', senderId, 'friends', receiverId)
  batch.set(senderFriendRef, { uid: receiverId, requestId, addedAt: serverTimestamp() })

  // 3. Add sender to receiver's friends list
  const receiverFriendRef = doc(firestore, 'users', receiverId, 'friends', senderId)
  batch.set(receiverFriendRef, { uid: senderId, requestId, addedAt: serverTimestamp() })

  await batch.commit()
}

/**
 * Declines a pending friend request.
 * @param requestId The ID of the friend request document
 */
export async function declineFriendRequest(requestId: string) {
  if (!requestId) return;
  const requestRef = doc(firestore, 'friend_requests', requestId)
  await updateDoc(requestRef, { status: 'declined' })
}

/**
 * Retrieves the friends list for a specific user.
 * @param userId The UID of the user
 * @returns An array of friend data
 */
export async function getFriendsList(userId: string) {
  if (!userId) return []

  const friendsRef = collection(firestore, 'users', userId, 'friends')
  const snap = await getDocs(friendsRef)
  
  if (snap.empty) return []

  return snap.docs.map(doc => ({
    id: doc.id,
    ...(doc.data() as FriendData)
  }))
}
