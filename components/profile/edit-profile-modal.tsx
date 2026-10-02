'use client'

import { useEffect, useRef, useState } from 'react'
import { User, updateProfile } from 'firebase/auth'
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage'
import { doc, updateDoc, setDoc } from 'firebase/firestore'
import { storage, firestore } from '@/lib/firebase'
import { Loader2, X } from 'lucide-react'
import Image from 'next/image'

interface EditProfileModalProps {
  open: boolean
  user: User | null
  onClose: () => void
  onSuccess: () => void
}

export function EditProfileModal({
  open,
  user,
  onClose,
  onSuccess,
}: EditProfileModalProps) {
  const [displayName, setDisplayName] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [avatarUrl, setAvatarUrl] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (open && user) {
      setDisplayName(user.displayName || '')
      setFile(null)
      setPreviewUrl(user.photoURL)
      setAvatarUrl('')
      setError(null)
    }
  }, [open, user])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isLoading) onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, isLoading, onClose])

  if (!open || !user) return null

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0]
    if (selected) {
      setFile(selected)
      setPreviewUrl(URL.createObjectURL(selected))
      setAvatarUrl('')
    }
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (isLoading) return
    setIsLoading(true)
    setError(null)

    try {
      let newPhotoUrl = user.photoURL

      // Upload new avatar if selected
      if (avatarUrl) {
        newPhotoUrl = avatarUrl
      } else if (file) {
        try {
          const fileRef = ref(storage, `avatars/${user.uid}`)
          await uploadBytes(fileRef, file)
          newPhotoUrl = await getDownloadURL(fileRef)
        } catch (uploadErr: any) {
          if (uploadErr.code === 'storage/quota-exceeded') {
            throw new Error('Storage limit reached. Please use a direct image URL instead.')
          }
          throw uploadErr
        }
      }

      // Update Firebase Auth profile
      await updateProfile(user, {
        displayName: displayName.trim(),
        photoURL: newPhotoUrl,
      })

      // Update Firestore user document
      const userRef = doc(firestore, 'users', user.uid)
      try {
        await updateDoc(userRef, {
          displayName: displayName.trim(),
          photoURL: newPhotoUrl,
        })
      } catch (err: any) {
        if (err.code === 'not-found') {
          await setDoc(userRef, {
            displayName: displayName.trim(),
            photoURL: newPhotoUrl,
            totalMatches: 0,
            pvpWins: 0,
            totalPvpMatches: 0,
            logicXP: 0,
            mathXP: 0,
            spatialXP: 0,
            observationXP: 0,
            speedXP: 0,
            recentMatches: [],
            unlockedTags: [],
            equippedTags: [],
            stats: {
              totalGamesPlayed: 0,
              pvpWins: 0,
            }
          })
        }
      }

      onSuccess()
      onClose()
    } catch (err: any) {
      console.error('Error updating profile:', err)
      setError(err.message || 'An error occurred while updating profile.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4"
      aria-hidden="false"
    >
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={() => !isLoading && onClose()}
        aria-hidden="true"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-profile-title"
        className="relative z-10 w-full max-w-md rounded-xl border border-border bg-card p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-200"
      >
        <div className="flex items-center justify-between mb-4">
          <h2 id="edit-profile-title" className="text-lg font-semibold text-foreground">
            Edit Profile
          </h2>
          <button
            type="button"
            onClick={onClose}
            disabled={isLoading}
            className="rounded-full p-1 hover:bg-muted text-muted-foreground transition-colors disabled:opacity-50"
          >
            <X className="size-5" />
          </button>
        </div>

        <form onSubmit={handleSave} className="flex flex-col gap-6">
          {error && (
            <div className="text-xs font-medium text-destructive bg-destructive/10 p-3 rounded-md">
              {error}
            </div>
          )}

          <div className="flex flex-col items-center gap-4">
            <div className="relative flex size-24 items-center justify-center rounded-full bg-muted border border-border overflow-hidden group">
              {previewUrl ? (
                <Image src={previewUrl} alt="Avatar Preview" fill className="object-cover" />
              ) : (
                <span className="text-3xl font-bold text-muted-foreground">
                  {displayName.charAt(0).toUpperCase() || '?'}
                </span>
              )}
              <div
                className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center cursor-pointer"
                onClick={() => inputRef.current?.click()}
              >
                <span className="text-xs font-medium text-white">Change</span>
              </div>
            </div>
            <input
              type="file"
              accept="image/*"
              className="hidden"
              ref={inputRef}
              onChange={handleFileChange}
            />
            <button
              type="button"
              className="text-xs font-medium text-primary hover:underline"
              onClick={() => inputRef.current?.click()}
            >
              Upload new picture
            </button>

            <div className="flex flex-col gap-2 w-full mt-2">
              <label htmlFor="avatarUrl" className="text-xs font-medium text-foreground text-center">
                Or enter direct image URL (Hotlink)
              </label>
              <input
                id="avatarUrl"
                type="url"
                value={avatarUrl}
                onChange={(e) => {
                  setAvatarUrl(e.target.value)
                  if (e.target.value) {
                    setPreviewUrl(e.target.value)
                    setFile(null)
                  }
                }}
                className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                placeholder="https://example.com/image.png"
                disabled={isLoading}
              />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="displayName" className="text-sm font-medium text-foreground">
              Display Name
            </label>
            <input
              id="displayName"
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
              placeholder="Enter your name"
              disabled={isLoading}
              required
            />
          </div>

          <div className="flex justify-end gap-3 mt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isLoading}
              className="rounded-lg border border-border bg-transparent px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="flex min-w-[100px] items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 disabled:opacity-70"
            >
              {isLoading ? <Loader2 className="size-4 animate-spin" /> : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
