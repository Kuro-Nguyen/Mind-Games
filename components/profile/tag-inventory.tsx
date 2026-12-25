'use client'

import { useState } from 'react'
import { doc, updateDoc } from 'firebase/firestore'
import { firestore } from '@/lib/firebase'
import { PLAYER_TAGS, getAllTags, getTagTier } from '@/lib/tags-config'
import { PlayerTag } from '@/components/ui/player-tag'
import type { UserStats } from '@/lib/services/user-stats'
import { X, Loader2, Check } from 'lucide-react'
import { useLanguage } from '@/components/language-provider'

interface TagInventoryProps {
  userId: string
  userStats: UserStats
  isPublicView?: boolean
}

export function TagInventory({ userId, userStats, isPublicView = false }: TagInventoryProps) {
  const { t } = useLanguage()
  const [localEquipped, setLocalEquipped] = useState<string[]>(userStats.equippedTags || [])
  const [isSaving, setIsSaving] = useState(false)
  const [saveSuccess, setSaveSuccess] = useState(false)

  const [isExpanded, setIsExpanded] = useState(false)
  const INITIAL_LIMIT = 8

  const unlockedTags = userStats.unlockedTags || []
  
  const allTags = getAllTags()
  
  // Calculate dynamically unlocked tags based on XP fields
  const dynamicallyUnlockedTags = allTags.filter(tag => {
    const currentValue = tag.conditionType ? (
      (userStats.stats as Record<string, number>)?.[tag.conditionType] || 
      (userStats as any)[tag.conditionType] || 0
    ) : 0;
    return tag.targetValue !== undefined && currentValue >= tag.targetValue;
  }).map(t => t.id);
  
  const allUnlockedTags = new Set([...unlockedTags, ...dynamicallyUnlockedTags]);

  const sortedTags = [...allTags].sort((a, b) => {
    const aUnlocked = allUnlockedTags.has(a.id) ? 1 : 0
    const bUnlocked = allUnlockedTags.has(b.id) ? 1 : 0
    // Unlocked first
    if (aUnlocked !== bUnlocked) return bUnlocked - aUnlocked
    // Then sort by rarity or name (placeholder logic)
    const nameA = t(a.nameKey) || a.id
    const nameB = t(b.nameKey) || b.id
    return nameA.localeCompare(nameB)
  })

  const displayedTags = isExpanded ? sortedTags : sortedTags.slice(0, INITIAL_LIMIT)
  const hasMoreTags = sortedTags.length > INITIAL_LIMIT

  const handleEquip = (tagId: string) => {
    if (!allUnlockedTags.has(tagId)) return
    if (localEquipped.includes(tagId)) return
    if (localEquipped.length >= 3) return // Max 3 tags
    setLocalEquipped([...localEquipped, tagId])
    setSaveSuccess(false)
  }

  const handleUnequip = (tagId: string) => {
    setLocalEquipped(localEquipped.filter(id => id !== tagId))
    setSaveSuccess(false)
  }

  const handleSave = async () => {
    setIsSaving(true)
    setSaveSuccess(false)
    try {
      const userRef = doc(firestore, 'users', userId)
      await updateDoc(userRef, {
        equippedTags: localEquipped
      })
      setSaveSuccess(true)
      setTimeout(() => setSaveSuccess(false), 3000)
    } catch (error) {
      console.error('Failed to save equipped tags', error)
    } finally {
      setIsSaving(false)
    }
  }

  // const handleGodMode = async () => {
  //   if (!confirm("Activate God Mode? This will max out stats.")) return;
  //   setIsSaving(true);
  //   try {
  //     const userRef = doc(firestore, 'users', userId);

  //     // 1. Get all tag IDs to unlock them
  //     const allTagIds = Object.keys(PLAYER_TAGS);

  //     // 2. Max out all stats to test Tier 3
  //     const maxedStats: Record<string, number> = { ...userStats.stats };
  //     Object.values(PLAYER_TAGS).forEach(tag => {
  //       if (tag.conditionType && tag.conditionType !== 'manual_grant') {
  //         maxedStats[tag.conditionType] = 105; // Set above Tier 3 requirement
  //       }
  //     });

  //     // 3. Push to Firestore
  //     await updateDoc(userRef, {
  //       unlockedTags: allTagIds,
  //       stats: maxedStats
  //     });

  //     alert("God Mode Activated! Please refresh the page.");
  //   } catch (error) {
  //     console.error(error);
  //   } finally {
  //     setIsSaving(false);
  //   }
  // };

  const hasChanges = JSON.stringify(localEquipped) !== JSON.stringify(userStats.equippedTags || [])

  return (
    <div className="flex flex-col gap-8 rounded-xl border border-border bg-card p-4 shadow-sm sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-4">
          <h2 className="text-xl font-semibold tracking-tight text-foreground">{t('tags.inventory')}</h2>
          {/*
          {process.env.NODE_ENV === 'development' && (
            <button
              onClick={handleGodMode}
              disabled={isSaving}
              className="px-2 py-1 text-xs font-bold bg-red-600 text-white rounded hover:bg-red-700 disabled:opacity-50"
            >
              DEV: God Mode
            </button>
          )}
          */}
        </div>
        {!isPublicView && hasChanges && (
          <button
            onClick={handleSave}
            disabled={isSaving}
            className="flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
          >
            {isSaving ? <Loader2 className="size-4 animate-spin" /> : (saveSuccess ? <Check className="size-4" /> : t('tags.saveChanges'))}
          </button>
        )}
      </div>

      {/* SECTION 1: EQUIPPED SLOTS */}
      <div className="space-y-3">
        <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">{t('tags.equipped')}</h3>
        <div className="flex flex-wrap items-center gap-5 rounded-xl border border-border bg-muted/30 p-3 sm:p-4">
          {[0, 1, 2].map(index => {
            const tagId = localEquipped[index]
            return (
              <div key={index} className="flex min-h-11 max-w-full items-center justify-center">
                {tagId ? (() => {
                  const tag = PLAYER_TAGS[tagId]
                  const currentValue = tag && tag.conditionType ? (
                    (userStats.stats as Record<string, number>)?.[tag.conditionType] || 
                    (userStats as any)[tag.conditionType] || 0
                  ) : 0;
                  const currentTier = tag ? getTagTier(tag, currentValue) : 1
                  return (
                    <div className="group relative flex max-w-full items-center">
                      <PlayerTag tagId={tagId} currentValue={currentValue} currentTier={currentTier} />
                      {!isPublicView && (
                        <button
                          onClick={() => handleUnequip(tagId)}
                          aria-label={`${t('tags.unequip')} ${tag ? t(tag.nameKey) : tagId}`}
                          className="absolute -right-2 -top-2 z-10 flex size-6 items-center justify-center rounded-full border border-border bg-card text-foreground opacity-0 shadow-sm transition-opacity hover:bg-destructive hover:text-white group-hover:opacity-100 group-focus-within:opacity-100 pointer-coarse:opacity-100"
                        >
                          <X className="size-3" />
                        </button>
                      )}
                    </div>
                  )
                })() : (
                  <span className="inline-flex h-10 min-w-[120px] items-center justify-center rounded-full border border-dashed border-border bg-background/50 text-xs font-medium text-muted-foreground">{t('tags.emptySlot')}</span>
                )}
              </div>
            )
          })}
        </div>
      </div>

      {/* SECTION 2: THE COLLECTION */}
      {!isPublicView && (
        <div className="space-y-4">
          <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">{t('tags.collection')}</h3>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-5">
            {displayedTags.map(tag => {
              const isUnlocked = allUnlockedTags.has(tag.id)
              if (tag.isSecret && !isUnlocked) return null;
              const isEquipped = localEquipped.includes(tag.id)

              const recordedValue = tag.conditionType ? (
                (userStats.stats as Record<string, number>)?.[tag.conditionType] || 
                (userStats as any)[tag.conditionType] || 0
              ) : 0;
              // The Bee event stores its campaign counter separately from achievement stats.
              const currentValue = tag.conditionType === 'hexa_hive_level'
                ? Math.max(recordedValue, userStats.hexa_hive_progress ?? 0)
                : recordedValue
              const currentTier = getTagTier(tag, currentValue);

              return (
                <div
                  key={tag.id}
                  onClick={() => handleEquip(tag.id)}
                  className={`relative inline-flex max-w-full items-center rounded-lg
                    ${isUnlocked ? '[&_button]:cursor-pointer' : '[&_button]:cursor-not-allowed'}
                    ${isEquipped ? 'ring-2 ring-primary/60 ring-offset-2 ring-offset-card' : ''}
                  `}
                >
                  <PlayerTag tagId={tag.id} isUnlocked={isUnlocked} currentValue={currentValue} currentTier={currentTier} />
                  {isEquipped && (
                    <span className="pointer-events-none absolute -right-2 -top-2 rounded-full bg-primary p-0.5 text-primary-foreground">
                      <Check className="size-3" strokeWidth={3} />
                    </span>
                  )}
                </div>
              )
            })}
          </div>

          {hasMoreTags && (
            <div className="flex justify-center mt-4">
              <button
                onClick={() => setIsExpanded(!isExpanded)}
                className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1 px-4 py-2 bg-secondary/30 hover:bg-secondary/50 rounded-full"
              >
                {isExpanded ? t('profile.showLess') : t('profile.showMore')}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
