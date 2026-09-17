import { useEffect, useState } from 'react'
import { doc, onSnapshot, updateDoc, setDoc } from 'firebase/firestore'
import { firestore } from '@/lib/firebase'
import { useAuth } from '@/components/auth-provider'

export interface UserSettings {
  theme: 'system' | 'light' | 'dark'
  language: 'en' | 'vi'
  minimalistPipesUi: boolean
  hideTimer: boolean
  bridgesSwipeMode: boolean
}

const defaultSettings: UserSettings = {
  theme: 'system',
  language: 'vi',
  minimalistPipesUi: false,
  hideTimer: false,
  bridgesSwipeMode: false,
}

export function useUserSettings() {
  const { user } = useAuth()
  const [settings, setSettings] = useState<UserSettings>(defaultSettings)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (!user) {
      setIsLoading(false)
      return
    }

    const userRef = doc(firestore, 'users', user.uid)
    const unsubscribe = onSnapshot(userRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data()
        if (data.settings) {
          setSettings({ ...defaultSettings, ...data.settings })
        } else {
          setSettings(defaultSettings)
        }
      } else {
        setSettings(defaultSettings)
      }
      setIsLoading(false)
    })

    return () => unsubscribe()
  }, [user])

  const updateSettings = async (newSettings: Partial<UserSettings>) => {
    if (!user) return

    const updated = { ...settings, ...newSettings }
    setSettings(updated) // Optimistic update

    const userRef = doc(firestore, 'users', user.uid)
    try {
      await updateDoc(userRef, {
        settings: updated,
      })
    } catch (error: any) {
      if (error.code === 'not-found') {
        // Document doesn't exist yet, create it with basic auth info + settings
        await setDoc(userRef, {
          displayName: user.displayName,
          photoURL: user.photoURL || null,
          settings: updated,
          totalMatches: 0,
          pvpWins: 0,
          totalPvpMatches: 0,
          logicXP: 0,
          mathXP: 0,
          spatialXP: 0,
          speedXP: 0,
          recentMatches: [],
          unlockedTags: [],
          equippedTags: [],
          stats: {
            totalGamesPlayed: 0,
            pvpWins: 0,
          }
        }, { merge: true })
      } else {
        console.error('Error updating settings:', error)
      }
    }
  }

  return { settings, updateSettings, isLoading }
}
