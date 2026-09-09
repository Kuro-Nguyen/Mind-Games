'use client'

import { useEffect } from 'react'
import { toast } from 'sonner'
import { PLAYER_TAGS } from '@/lib/tags-config'
import { useLanguage } from '@/components/language-provider'
import { useRouter } from 'next/navigation'

export function TagUnlockNotifier() {
  const { t } = useLanguage()
  const router = useRouter()

  useEffect(() => {
    const handleUnlocked = (e: CustomEvent<string[]>) => {
      const unlockedTags = e.detail || []
      
      unlockedTags.forEach((tagId) => {
        const tag = PLAYER_TAGS[tagId]
        if (!tag) return
        
        const label = t(tag.nameKey as any)
        const tagName = label.startsWith('tags.') ? tag.nameKey.split('.').pop() || tagId : label

        toast.custom((t_id) => (
          <div className="flex w-full min-w-[320px] items-center gap-4 rounded-2xl border border-border/50 bg-card/95 p-4 shadow-xl backdrop-blur-sm animate-in slide-in-from-bottom-2 fade-in duration-300">
            <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-primary/10 text-2xl shadow-inner border border-primary/20">
              {tag.icon || '🏆'}
            </div>
            <div className="flex-1">
              <h3 className="text-[11px] font-black uppercase tracking-wider text-primary">New Tag Unlocked!</h3>
              <p className="text-sm font-bold text-foreground mt-0.5">{tagName}</p>
            </div>
            <button
              onClick={() => {
                toast.dismiss(t_id)
                router.push('/profile')
              }}
              className="shrink-0 rounded-xl bg-primary px-4 py-2 text-xs font-bold text-primary-foreground shadow-sm transition-all hover:scale-105 active:scale-95"
            >
              Equip
            </button>
          </div>
        ), {
          duration: 6000,
          id: `tag-unlock-${tagId}` // Prevent duplicate toasts for the same tag
        })
      })
    }

    window.addEventListener('achievements-unlocked', handleUnlocked as EventListener)
    return () => {
      window.removeEventListener('achievements-unlocked', handleUnlocked as EventListener)
    }
  }, [t, router])

  return null
}
