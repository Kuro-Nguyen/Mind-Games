'use client'

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from 'react'
import { User, onAuthStateChanged, signOut as firebaseSignOut } from 'firebase/auth'
import { auth, firestore } from '@/lib/firebase'
import { doc, getDoc, setDoc, collection, query, where, getDocs, limit } from 'firebase/firestore'
import { usePresence } from '@/hooks/usePresence'
import { useGlobalNotifications } from '@/hooks/useGlobalNotifications'

interface AuthContextValue {
  user: User | null
  isLoading: boolean
  signOut: () => Promise<void>
  reloadUser: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  isLoading: true,
  signOut: async () => {},
  reloadUser: async () => {},
})

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser)
      setIsLoading(false)
    })

    return () => unsubscribe()
  }, [])

  usePresence(user?.uid)
  useGlobalNotifications(user)

  useEffect(() => {
    async function checkAndGenerateFriendCode(firebaseUser: User) {
      try {
        const userRef = doc(firestore, 'users', firebaseUser.uid)
        const snap = await getDoc(userRef)
        const data = snap.data()
        
        if (!data?.friendCode) {
          let code = ''
          let isUnique = false
          
          while (!isUnique) {
            // Generate a 6 character uppercase alphanumeric code
            code = Math.random().toString(36).substring(2, 8).toUpperCase()
            
            // Check for collisions
            const q = query(collection(firestore, 'users'), where('friendCode', '==', code), limit(1))
            const querySnapshot = await getDocs(q)
            if (querySnapshot.empty) {
              isUnique = true
            }
          }
          
          // Set or update the user document with the new friend code
          await setDoc(userRef, { 
            friendCode: code,
            displayName: firebaseUser.displayName,
            photoURL: firebaseUser.photoURL 
          }, { merge: true })
        } else if (data.displayName !== firebaseUser.displayName || data.photoURL !== firebaseUser.photoURL) {
          // Avoid a redundant write every time the player opens the site.
          await setDoc(userRef, {
            displayName: firebaseUser.displayName,
            photoURL: firebaseUser.photoURL
          }, { merge: true })
        }
      } catch (error) {
        console.error("Failed to generate friend code:", error)
      }
    }

    if (user) {
      checkAndGenerateFriendCode(user)
    }
  }, [user])

  const signOut = useCallback(async () => {
    await firebaseSignOut(auth)
  }, [])

  const reloadUser = useCallback(async () => {
    if (auth.currentUser) {
      await auth.currentUser.reload()
      // Clone the user to force React state update
      setUser(Object.assign(Object.create(Object.getPrototypeOf(auth.currentUser)), auth.currentUser))
    }
  }, [])

  return (
    <AuthContext.Provider value={{ user, isLoading, signOut, reloadUser }}>
      {children}
    </AuthContext.Provider>
  )
}

/** Use this hook anywhere in client components to access auth state. */
export function useAuth() {
  return useContext(AuthContext)
}
