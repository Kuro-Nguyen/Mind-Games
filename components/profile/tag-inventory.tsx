'use client'

import { useEffect, useMemo, useState } from 'react'
import { doc, updateDoc } from 'firebase/firestore'
import {
  ArrowDownWideNarrow, Check, ChevronDown, Crown, Gem, Gift, Loader2,
  Medal, Search, SearchX, Shield, X,
} from 'lucide-react'
import { toast } from 'sonner'
import { useLanguage } from '@/components/language-provider'
import { PlayerTag } from '@/components/ui/player-tag'
import { firestore } from '@/lib/firebase'
import { getAllTags } from '@/lib/tags-config'
import {
  inventoryItems, selectTags, ORDERS, RARITIES,
  type InventoryFilter, type InventoryItem, type InventoryOrder,
} from '@/lib/tag-inventory'
import type { UserStats } from '@/lib/services/user-stats'
import type { TagRarity } from '@/types/tags'
import { cn } from '@/lib/utils'
import styles from './tag-inventory.module.css'

interface TagInventoryProps {
  userId: string
  userStats: UserStats
  isPublicView?: boolean
}

const MAX_EQUIPPED = 3
const PAGE_SIZE = 8
const MOBILE_PAGE_SIZE = 4
const ORDER_KEY = 'mind-games:inventory:order'
const rarityStyle = {
  mythic: { icon: Crown, color: 'bg-amber-500/15 text-amber-700 dark:text-amber-300' },
  epic: { icon: Gem, color: 'bg-purple-500/10 text-purple-700 dark:text-purple-300' },
  elite: { icon: Shield, color: 'bg-sky-500/10 text-sky-700 dark:text-sky-300' },
  common: { icon: Medal, color: 'bg-stone-500/10 text-stone-600 dark:text-stone-300' },
  event: { icon: Gift, color: 'bg-rose-500/10 text-rose-700 dark:text-rose-300' },
}

interface TagListProps {
  items: InventoryItem[]
  equipped: string[]
  saving: boolean
  onToggle: (id: string) => void
  progress?: boolean
}

function TagList({ items, equipped, saving, onToggle, progress }: TagListProps) {
  const { t } = useLanguage()
  const [expanded, setExpanded] = useState(false)
  return (
    <div className="pb-3 pt-2">
      <ul className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 px-1 sm:gap-x-4 sm:gap-y-3">
        {(expanded ? items : items.slice(0, PAGE_SIZE)).map(({ tag, unlocked, value, tier, goal, progressLabel }, index) => {
          const active = equipped.includes(tag.id)
          return (
            <li key={tag.id} className={cn(
              'flex min-h-11 max-w-full flex-col items-center justify-center gap-1 min-w-[calc(50%-0.375rem)] sm:min-w-[calc(33.33%-0.67rem)] min-[55rem]:min-w-[calc(25%-0.75rem)]',
              !expanded && index >= MOBILE_PAGE_SIZE && 'hidden sm:flex',
            )}>
              <div className="relative inline-flex max-w-full">
                <PlayerTag
                  tagId={tag.id}
                  currentTier={tier}
                  currentValue={value}
                  progressLabel={progressLabel}
                  isUnlocked={unlocked}
                  equipment={unlocked ? {
                    active, disabled: saving, full: equipped.length >= MAX_EQUIPPED, onToggle: () => onToggle(tag.id),
                  } : undefined}
                />
                {active && (
                  <span aria-hidden className="pointer-events-none absolute -right-1.5 -top-1 z-10 grid size-4 place-items-center rounded-full bg-primary text-primary-foreground ring-2 ring-card">
                    <Check size={11} strokeWidth={3} />
                  </span>
                )}
              </div>
              {progress && (
                <span className="text-[11px] font-medium tabular-nums text-muted-foreground">
                  {progressLabel ?? (goal ? value + ' / ' + goal : t(unlocked ? 'tags.owned' : 'tags.locked'))}
                </span>
              )}
            </li>
          )
        })}
      </ul>
      {items.length > MOBILE_PAGE_SIZE && (
        <div className={cn('mt-2 flex justify-center', items.length <= PAGE_SIZE && 'sm:hidden')}>
          <button
            type="button"
            aria-expanded={expanded}
            onClick={() => setExpanded(!expanded)}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-lg px-3 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            {expanded ? t('tags.lessTags') : (
              <>
                <span className="sm:hidden">{t('tags.moreTags').replace('{n}', items.length - MOBILE_PAGE_SIZE)}</span>
                <span className="hidden sm:inline">{t('tags.moreTags').replace('{n}', items.length - PAGE_SIZE)}</span>
              </>
            )}
            <ChevronDown className={cn('size-3.5', expanded && 'rotate-180')} />
          </button>
        </div>
      )}
    </div>
  )
}

function RarityGroup({ rarity, initialOpen, filtered, ...props }: TagListProps & { rarity: TagRarity; initialOpen: boolean; filtered: boolean }) {
  const { t } = useLanguage()
  const [open, setOpen] = useState(initialOpen)
  const { color, icon: Icon } = rarityStyle[rarity]
  const owned = props.items.filter(item => item.unlocked).length
  return (
    <section className="border-b border-border last:border-0">
      <h3>
        <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}
          className="group flex min-h-11 w-full sm:min-h-13 items-center gap-2.5 rounded-lg py-2 text-left text-sm font-semibold">
          <span className={cn('grid size-7 place-items-center rounded-lg', color)}>
            <Icon className="size-4" strokeWidth={2} />
          </span>
          {t('tags.rarity.' + rarity)}
          <span className="ml-auto flex items-center gap-3">
            {!filtered && <span aria-hidden className="hidden h-1 w-20 overflow-hidden rounded-full bg-muted sm:block">
              <span className={cn('block h-full rounded-full', color, 'bg-current!')} style={{ width: owned / props.items.length * 100 + '%' }} />
            </span>}
            <span className="min-w-10 text-right text-xs font-medium tabular-nums text-muted-foreground">
              {!filtered && <><span className="sr-only">{t('tags.owned')} </span>{owned} / </>}{props.items.length}
            </span>
            <ChevronDown className={cn('size-4 text-muted-foreground group-hover:text-foreground motion-safe:transition-transform', open && 'rotate-180')} />
          </span>
        </button>
      </h3>
      {open && <TagList {...props} />}
    </section>
  )
}

function Collection({ items, equipped, saving, onToggle }: TagListProps) {
  const { t, locale } = useLanguage()
  const [filter, setFilter] = useState<InventoryFilter>('all')
  const [order, setOrder] = useState<InventoryOrder>('rarity')
  const [query, setQuery] = useState('')
  useEffect(() => {
    try {
      const stored = localStorage.getItem(ORDER_KEY)
      const choice = ORDERS.find(key => key === stored)
      if (choice) setOrder(choice)
    } catch { /* Storage can be disabled by the browser. */ }
  }, [])

  const visible = useMemo(() => selectTags(items, query, filter, order, locale), [items, query, filter, order, locale])
  const groups = RARITIES.map(rarity => ({ rarity, items: visible.filter(item => item.tag.rarity === rarity) }))
    .filter(group => group.items.length)
  const featured = groups.find(group => group.items.some(item => item.unlocked)) ?? groups.find(group => group.rarity === 'common') ?? groups[0]
  const controls = { equipped, saving, onToggle }

  return (
    <div>
      <div className="flex flex-col gap-3 pb-2 md:flex-row md:items-center md:justify-between">
        <div role="group" aria-label={t('tags.filter')} className="flex gap-1 rounded-xl bg-muted/70 p-1">
          {(['all', 'owned', 'locked'] as const).map(key => (
            <button type="button" key={key} aria-pressed={filter === key} onClick={() => setFilter(key)}
              className={cn(
                'min-h-8 flex-1 whitespace-nowrap rounded-lg px-1.5 text-xs font-medium transition-colors sm:px-3',
                filter === key ? 'bg-card text-foreground shadow-sm ring-1 ring-border' : 'text-muted-foreground hover:text-foreground',
              )}>
              {t('tags.' + key)}
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <div className="relative min-w-0 flex-1 md:w-44">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              value={query}
              aria-label={t('tags.search')}
              placeholder={t('tags.search')}
              onChange={e => setQuery(e.target.value)}
              className="h-10 w-full rounded-xl border border-border bg-background/40 pl-9 pr-7 text-base outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring sm:text-sm"
            />
            {query && (
              <button type="button" onClick={() => setQuery('')} aria-label={t('tags.clear')}
                className="absolute inset-y-0 right-0 grid w-8 place-items-center text-muted-foreground hover:text-foreground">
                <X size={14} />
              </button>
            )}
          </div>
          <div className="relative flex items-center">
            <ArrowDownWideNarrow className="pointer-events-none absolute left-3 size-4 text-muted-foreground" />
            <select
              aria-label={t('tags.sort')}
              value={order}
              onChange={e => {
                const choice = e.target.value as InventoryOrder
                setOrder(choice)
                try { localStorage.setItem(ORDER_KEY, choice) } catch { /* Keep the choice in memory. */ }
              }}
              className="h-10 cursor-pointer appearance-none rounded-xl border border-border bg-card pl-9 pr-7 text-xs font-medium focus-visible:ring-2 focus-visible:ring-ring sm:text-sm"
            >
              {ORDERS.map(key => <option value={key} key={key}>{t('tags.order.' + key)}</option>)}
            </select>
            <ChevronDown className="pointer-events-none absolute right-2.5 size-3.5 text-muted-foreground" />
          </div>
        </div>
      </div>
      {visible.length === 0 ? (
        <div role="status" className="flex flex-col items-center gap-2 py-7 text-sm text-muted-foreground">
          <SearchX size={22} />
          {t('tags.noResults')}
          <button type="button" className="p-2 font-medium text-foreground underline underline-offset-4"
            onClick={() => { setFilter('all'); setQuery('') }}>{t('tags.reset')}</button>
        </div>
      ) : order === 'rarity' ? (
        <div key={filter + query.trim()}>
          {groups.map(group => (
            <RarityGroup key={group.rarity} filtered={filter !== 'all' || !!query.trim()} {...group} {...controls} initialOpen={!!query.trim() || featured === group} />
          ))}
        </div>
      ) : (
        <TagList key={order + filter + query} {...controls} items={visible} progress={order === 'progress'} />
      )}
    </div>
  )
}

export function TagInventory({ userId, userStats, isPublicView = false }: TagInventoryProps) {
  const { t } = useLanguage()
  const [draft, setDraft] = useState<string[] | null>(null)
  const [saving, setSaving] = useState(false)
  const items = useMemo(() => inventoryItems(getAllTags(), userStats, t), [userStats, t])
  const owned = items.filter(item => item.unlocked).length
  const saved = userStats.equippedTags ?? []
  const equipped = isPublicView ? saved : draft ?? saved
  const changed = saved.length !== equipped.length || saved.some((id, index) => id !== equipped[index])

  function toggle(id: string) {
    if (isPublicView || saving) return
    const active = equipped.includes(id)
    if (!active && !items.some(item => item.tag.id === id && item.unlocked)) return
    if (!active && equipped.length >= MAX_EQUIPPED) {
      toast.info(t('tags.full'), { id: 'inventory-full' })
      return
    }
    const next = active ? equipped.filter(current => current !== id) : [...equipped, id]
    setDraft(next.length === saved.length && next.every((current, i) => current === saved[i]) ? null : next)
  }

  async function save() {
    if (saving || isPublicView || !changed) return
    setSaving(true)
    try {
      await updateDoc(doc(firestore, 'users', userId), { equippedTags: equipped })
      setDraft(null)
      toast.success(t('tags.saved'))
    } catch {
      toast.error(t('tags.saveError'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className={cn(styles.inventory, 'flex min-w-0 flex-col gap-4 rounded-xl border border-border bg-card p-3.5 shadow-sm sm:gap-5 sm:p-6')}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-xl font-semibold tracking-tight text-foreground">{t('tags.inventory')}</h2>
        {!isPublicView && (
          <div className="flex items-center gap-2 text-xs font-medium tabular-nums text-muted-foreground">
            <span className="font-semibold text-foreground">{owned} / {items.length}</span>
            {t('tags.owned')}
          </div>
        )}
      </div>

      <div className="rounded-xl border border-border bg-muted/35 px-3 py-3 sm:px-4">
        <div className="flex min-h-6 flex-wrap items-center justify-between gap-2">
          <h3 className="flex items-center gap-2 text-sm font-medium">
            {t('tags.wearing')}
            {!isPublicView && <span className="text-xs tabular-nums text-muted-foreground">{equipped.length}/{MAX_EQUIPPED}</span>}
          </h3>
          {!isPublicView && (changed || saving) && (
            <div className="ml-auto flex items-center gap-1">
              <button type="button" onClick={() => setDraft(null)} disabled={saving}
                className="rounded-lg px-2 py-2 text-xs font-medium text-muted-foreground hover:text-foreground">
                {t('tags.cancel')}
              </button>
              <button type="button" onClick={save} disabled={saving}
                className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-2 text-xs font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-60">
                {saving ? <Loader2 className="size-3.5 animate-spin" /> : <Check size={14} />}
                {t('tags.saveChanges')}
              </button>
            </div>
          )}
        </div>
        <div className="mt-2 flex flex-wrap items-center justify-center gap-x-4 gap-y-0.5 py-0.5 sm:justify-start sm:gap-x-6">
          {Array.from({ length: isPublicView ? saved.length : MAX_EQUIPPED }, (_, index) => {
            const id = equipped[index]
            const item = items.find(entry => entry.tag.id === id)
            return id ? (
              <div key={id} className="relative inline-flex min-h-11 max-w-full items-center">
                <PlayerTag tagId={id} currentValue={item?.value} currentTier={item?.tier} />
                {!isPublicView && (
                  <button type="button" disabled={saving} onClick={() => toggle(id)}
                    aria-label={t('tags.unequip') + ' ' + (item?.name ?? id)}
                    className="absolute -right-3 -top-2 z-10 grid size-8 place-items-center rounded-full">
                    <span className="grid size-5 place-items-center rounded-full border border-border bg-card shadow-sm transition-colors hover:bg-primary hover:text-primary-foreground">
                      <X size={12} />
                    </span>
                  </button>
                )}
              </div>
            ) : (
              <div key={index}
                className="grid h-8 min-w-14 flex-1 place-items-center rounded-lg border border-dashed border-foreground/20 text-xs text-muted-foreground sm:max-w-36">
                {t('tags.emptySlot')}
              </div>
            )
          })}
        </div>
      </div>

      {!isPublicView && <Collection items={items} equipped={equipped} saving={saving} onToggle={toggle} />}
    </div>
  )
}
