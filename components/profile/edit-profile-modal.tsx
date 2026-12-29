'use client'

import NextImage from 'next/image'

import { useEffect, useRef, useState, type PointerEvent } from 'react'
import type { User } from 'firebase/auth'
import { Camera, Loader2, X } from 'lucide-react'
import { useLanguage } from '@/components/language-provider'
import { drawCrop, initialCrop, saveProfile, type Crop } from '@/lib/services/profile-avatar'

interface EditProfileModalProps {
  open: boolean
  user: User | null
  onClose: () => void
  onSuccess: () => Promise<void>
}

function imageLink(value: string) {
  try {
    const url = new URL(value.trim())
    return url.protocol === 'https:' && !url.username && !url.password ? url.href : ''
  } catch {
    return ''
  }
}

export function EditProfileModal({ open, user, onClose, onSuccess }: EditProfileModalProps) {
  const { t } = useLanguage()
  const [name, setName] = useState('')
  const [link, setLink] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [image, setImage] = useState<HTMLImageElement | null>(null)
  const [crop, setCrop] = useState(initialCrop)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [failedPreview, setFailedPreview] = useState('')
  const canvas = useRef<HTMLCanvasElement>(null)
  const drag = useRef<{ x: number; y: number; crop: Crop } | null>(null)
  const input = useRef<HTMLInputElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const copy = (key: string) => t('profile.avatar.' + key)

  useEffect(() => {
    const modal = dialog.current
    if (!open || !user || !modal) return
    setName(user.displayName || '')
    setFile(null)
    setImage(null)
    setLink('')
    setError('')
    setFailedPreview('')
    modal.showModal()
    return () => modal.close()
  }, [open, user])

  useEffect(() => {
    if (!file || !open) return
    const src = URL.createObjectURL(file)
    const loaded = new Image()
    loaded.onload = () => {
      if (loaded.naturalWidth * loaded.naturalHeight > 40_000_000) {
        setError('invalidImage')
        setFile(null)
        return
      }
      setCrop(initialCrop)
      setImage(loaded)
    }
    loaded.onerror = () => {
      setError('invalidImage')
      setFile(null)
    }
    loaded.src = src
    return () => {
      loaded.onload = loaded.onerror = null
      URL.revokeObjectURL(src)
    }
  }, [file, open])

  useEffect(() => {
    if (image && canvas.current) drawCrop(canvas.current, image, crop)
  }, [image, crop])

  if (!open || !user) return null

  const preview = link ? imageLink(link) : user.photoURL
  const busy = saving || (!!file && !image)
  const move = (e: PointerEvent<HTMLCanvasElement>) => {
    if (!drag.current || !image || saving) return
    const { x, y, crop: original } = drag.current
    const side = Math.min(image.naturalWidth, image.naturalHeight) / original.zoom
    const scale = side / e.currentTarget.clientWidth
    const offset = (start: number, delta: number, dimension: number) =>
      dimension <= side ? 0 : Math.max(-1, Math.min(1, start - 2 * delta * scale / (dimension - side)))
    setCrop({
      zoom: original.zoom,
      x: offset(original.x, e.clientX - x, image.naturalWidth),
      y: offset(original.y, e.clientY - y, image.naturalHeight),
    })
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    if (!user || busy || !name.trim()) return
    const url = imageLink(link)
    if (link.trim() && (!url || failedPreview === url)) return setError('invalidUrl')
    setError('')
    setSaving(true)
    try {
      await saveProfile(user, name.trim(), url, image ? canvas.current : null)
      await onSuccess()
      onClose()
    } catch (err) {
      const code = err instanceof Error ? err.message : ''
      setError(['invalidImage', 'tooFast', 'uploadFailed', 'syncFailed'].includes(code) ? code : 'saveFailed')
    } finally {
      setSaving(false)
    }
  }

  return (
    <dialog ref={dialog} aria-labelledby="edit-profile-title"
      className="fixed inset-0 m-auto max-h-[92dvh] w-[calc(100%-2rem)] max-w-md overflow-y-auto rounded-2xl border border-border bg-card p-5 text-card-foreground shadow-2xl backdrop:bg-black/50 backdrop:backdrop-blur-sm sm:p-6"
      onCancel={e => { e.preventDefault(); if (!saving) onClose() }}
      onClick={e => {
        if (e.target !== e.currentTarget || saving) return
        const rect = e.currentTarget.getBoundingClientRect()
        if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) onClose()
      }}
    >
      <div className="mb-5 flex items-center justify-between">
        <h2 id="edit-profile-title" className="text-lg font-semibold">{t('profile.editProfile')}</h2>
        <button type="button" aria-label={copy('cancel')} onClick={onClose} disabled={saving} className="rounded-lg p-2 hover:bg-muted">
          <X className="size-5" />
        </button>
      </div>
      <form onSubmit={handleSave} className="flex flex-col gap-4">
        <div className="flex flex-col items-center gap-2">
          <div className="relative flex size-32 items-center justify-center overflow-hidden rounded-full bg-muted ring-2 ring-border ring-offset-2 ring-offset-card">
            {image ? (
              <canvas ref={canvas} width={384} height={384} aria-label={copy('crop')}
                className="size-full touch-none cursor-grab active:cursor-grabbing"
                onPointerDown={e => {
                  if (!e.isPrimary || saving) return
                  e.currentTarget.setPointerCapture(e.pointerId)
                  drag.current = { x: e.clientX, y: e.clientY, crop }
                }}
                onPointerMove={move} onLostPointerCapture={() => { drag.current = null }} />
            ) : preview && preview !== failedPreview ? (
              <NextImage width={144} height={144} unoptimized src={preview} alt={copy('photo')} className="size-full object-cover" referrerPolicy="no-referrer"
                onError={() => setFailedPreview(preview)} />
            ) : (
              <span className="text-4xl font-bold text-muted-foreground">{name.trim()[0]?.toUpperCase() || '?'}</span>
            )}
          </div>
          {image && (
            <label className="flex w-full flex-col items-center gap-1 text-xs text-muted-foreground">
              {copy('crop')}
              <input type="range" min="1" max="3" step=".01" value={crop.zoom} disabled={saving}
                onChange={e => setCrop({ ...crop, zoom: Number(e.target.value) })} className="w-48 accent-primary" />
            </label>
          )}
          <input type="file" accept="image/jpeg,image/png,image/webp" ref={input} hidden
            onChange={e => {
              const chosen = e.target.files?.[0]
              e.target.value = ''
              if (!chosen) return
              if (chosen.size > 10 * 1024 * 1024 || !['image/png', 'image/jpeg', 'image/webp'].includes(chosen.type)) {
                setError('invalidImage')
                return
              }
              setLink('')
              setError('')
              setImage(null)
              setFile(chosen)
            }} />
          <button type="button" disabled={saving} onClick={() => input.current?.click()}
            className="mt-1 inline-flex items-center gap-2 rounded-full bg-secondary px-4 py-2 text-sm font-medium hover:bg-secondary/80">
            <Camera className="size-4" /> {copy('choose')}
          </button>
          <p className="text-center text-xs text-muted-foreground">{copy('public')}</p>
        </div>
        <label className="flex flex-col gap-1.5 text-sm font-medium">
          {copy('link')}
          <input type="url" maxLength={1500} value={link} onChange={e => {
            setFile(null)
            setImage(null)
            setLink(e.target.value)
            setError('')
            setFailedPreview('')
          }} placeholder="https://example.com/image.png" disabled={saving}
            className="rounded-lg border border-border bg-background px-3 py-2 font-normal focus-visible:ring-2 focus-visible:ring-primary" />
        </label>
        <label className="flex flex-col gap-1.5 text-sm font-medium">
          {copy('name')}
          <input type="text" autoComplete="nickname" value={name} onChange={e => setName(e.target.value)}
            maxLength={64} required disabled={saving}
            className="rounded-lg border border-border bg-background px-3 py-2 font-normal focus-visible:ring-2 focus-visible:ring-primary" />
        </label>
        {error && <div role="alert" className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">{copy(error)}</div>}
        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} disabled={saving} className="rounded-lg border border-border px-4 py-2 text-sm hover:bg-muted">
            {copy('cancel')}
          </button>
          <button type="submit" disabled={busy || !name.trim()}
            className="flex min-w-28 items-center justify-center rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-60">
            {saving ? <Loader2 className="size-4 animate-spin" /> : t('tags.saveChanges')}
          </button>
        </div>
      </form>
    </dialog>
  )
}
