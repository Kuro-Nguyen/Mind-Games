'use client'

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react'
import { dictionaries, type Dictionary, type Locale } from '@/lib/i18n/dictionaries'

// ── Types ─────────────────────────────────────────────────────────────────────

type NestedKeyOf<T, Prefix extends string = ''> = T extends object
  ? {
      [K in keyof T & string]: T[K] extends object
        ? NestedKeyOf<T[K], Prefix extends '' ? K : `${Prefix}.${K}`>
        : Prefix extends ''
        ? K
        : `${Prefix}.${K}`
    }[keyof T & string]
  : never

type DictionaryKey = NestedKeyOf<Dictionary>

interface LanguageContextValue {
  locale: Locale
  setLocale: (locale: Locale) => void
  t: (key: any) => any
}

// ── Context ───────────────────────────────────────────────────────────────────

const LanguageContext = createContext<LanguageContextValue | null>(null)

// ── Helper: nested key resolver ───────────────────────────────────────────────

function resolve(obj: Record<string, unknown>, path: string): any {
  const parts = path.split('.')
  let current: unknown = obj
  for (const part of parts) {
    if (current == null || typeof current !== 'object') return path
    current = (current as Record<string, unknown>)[part]
  }
  return current !== undefined ? current : path
}

// ── Provider ──────────────────────────────────────────────────────────────────

const STORAGE_KEY = 'app_language'

export function LanguageProvider({ children }: { children: ReactNode }) {
  // Start with 'en' on both server and first client render (hydration-safe)
  const [locale, setLocaleState] = useState<Locale>('en')
  const [mounted, setMounted] = useState(false)

  // After mount, read persisted preference from localStorage
  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY) as Locale | null
    if (stored === 'en' || stored === 'vi') {
      setLocaleState(stored)
    }
    setMounted(true)
  }, [])

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next)
    localStorage.setItem(STORAGE_KEY, next)
  }, [])

  const t = useCallback(
    (key: any): any => {
      const dict = dictionaries[locale] as unknown as Record<string, unknown>
      return resolve(dict, key)
    },
    [locale]
  )

  // Suppress any flicker by not rendering children until mounted
  // (keeps parity with next-themes pattern used by ThemeProvider)
  return (
    <LanguageContext.Provider value={{ locale, setLocale, t }}>
      {mounted ? children : <>{children}</>}
    </LanguageContext.Provider>
  )
}

// ── Hook ──────────────────────────────────────────────────────────────────────

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext)
  if (!ctx) {
    throw new Error('useLanguage must be used within a <LanguageProvider>')
  }
  return ctx
}
