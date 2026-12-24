import { updateProfile, type User } from 'firebase/auth'
import { doc, setDoc } from 'firebase/firestore'
import { auth, firestore } from '@/lib/firebase'

export type Crop = { x: number; y: number; zoom: number }
export const initialCrop: Crop = { x: 0, y: 0, zoom: 1 }

export function drawCrop(canvas: HTMLCanvasElement, image: HTMLImageElement, crop: Crop) {
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('invalidImage')
  const size = Math.min(image.naturalWidth, image.naturalHeight) / crop.zoom
  const x = (image.naturalWidth - size) * (crop.x + 1) / 2
  const y = (image.naturalHeight - size) * (crop.y + 1) / 2
  ctx.clearRect(0, 0, canvas.width, canvas.height)
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(image, x, y, size, size, 0, 0, canvas.width, canvas.height)
}

async function uploadAvatar(user: User, canvas: HTMLCanvasElement) {
  const file = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/webp', .93))
  if (!file) throw new Error('invalidImage')
  const response = await fetch('/api/avatar', {
    method: 'POST',
    headers: { Authorization: `Bearer ${await user.getIdToken()}`, 'Content-Type': file.type },
    body: file,
  })
  if (!response.ok) {
    if (response.status === 429) throw new Error('tooFast')
    if (response.status === 415 || response.status === 413) throw new Error('invalidImage')
    throw new Error('uploadFailed')
  }
  const { url } = await response.json()
  if (typeof url !== 'string' || !url.startsWith('https://')) throw new Error('uploadFailed')
  return url
}

async function cleanAvatar(user: User, url: string | null) {
  if (!url) return
  try {
    const location = new URL(url)
    const prefix = `/avatars/${user.uid}/`
    if (!location.hostname.endsWith('.public.blob.vercel-storage.com') ||
        !location.pathname.startsWith(prefix)) return
    const id = location.pathname.slice(prefix.length).match(/^([a-f0-9-]{36})\.webp$/)?.[1]
    if (!id) return
    const response = await fetch('/api/avatar?id=' + id, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${await user.getIdToken()}` },
      keepalive: true,
    })
    if (!response.ok) console.warn('Previous avatar cleanup deferred')
  } catch {
    console.warn('Previous avatar could not be removed')
  }
}

export async function saveProfile(user: User, name: string, link: string, canvas: HTMLCanvasElement | null) {
  // The provider can expose a snapshot. Mutate the active Firebase Auth user.
  const current = auth.currentUser
  if (!current || current.uid !== user.uid) throw new Error('saveFailed')
  const before = { displayName: current.displayName, photoURL: current.photoURL }
  const uploaded = canvas ? await uploadAvatar(current, canvas) : null
  const next = { displayName: name, photoURL: uploaded || link || before.photoURL }

  try {
    await updateProfile(current, next)
    try {
      await setDoc(doc(firestore, 'users', current.uid), next, { merge: true })
    } catch {
      // Leave the previous image usable if the database rejects this update.
      try {
        await updateProfile(current, before)
      } catch {
        throw new Error('syncFailed')
      }
      throw new Error('saveFailed')
    }
  } catch (error) {
    if (uploaded && current.photoURL !== uploaded) await cleanAvatar(current, uploaded)
    throw error
  }
  if (before.photoURL !== next.photoURL) void cleanAvatar(current, before.photoURL)
}
