'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Brain } from 'lucide-react'
import { useTheme } from 'next-themes'
import { useAuth } from '@/components/auth-provider'
import { AuthModal } from '@/components/auth-modal'
import { LanguageToggle } from '@/components/language-toggle'
import { SocialHub } from '@/components/social/social-hub'
import Image from 'next/image'

// ── Inline SVG Icons ──────────────────────────────────────────────────────────
function IconChevronDown({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function IconUser({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <circle cx="12" cy="8" r="3.5" stroke="currentColor" strokeWidth="1.6" />
      <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  )
}

function IconSettings({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.6" />
      <path d="M12 4v2M12 18v2M4 12H2M22 12h-2M6.34 6.34l-1.42-1.42M19.07 19.07l-1.41-1.41M6.34 17.66l-1.42 1.42M19.07 4.93l-1.41 1.41" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  )
}

function IconLogOut({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M16 17l5-5-5-5M21 12H9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function IconLogIn({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M10 17l5-5-5-5M15 12H3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function IconSun({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.75" />
      <path
        d="M12 2v2M12 20v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M2 12h2M20 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"
        stroke="currentColor" strokeWidth="1.75" strokeLinecap="round"
      />
    </svg>
  )
}

function IconMoon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M21 12.79A9 9 0 1 1 11.21 3a7 7 0 0 0 9.79 9.79Z"
        stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"
      />
    </svg>
  )
}

// ── Theme Toggle ──────────────────────────────────────────────────────────────
function ThemeToggle() {
  const [mounted, setMounted] = useState(false)
  const { theme, resolvedTheme, setTheme } = useTheme()

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) {
    return <div className="size-8" />
  }

  const isDark = (resolvedTheme ?? theme) === 'dark'

  return (
    <button
      type="button"
      id="theme-toggle"
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      onClick={() => setTheme(isDark ? 'light' : 'dark')}
      className="flex size-8 items-center justify-center rounded border border-border text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
    >
      <span className="transition-transform duration-300" style={{ transform: isDark ? 'rotate(0deg)' : 'rotate(180deg)' }}>
        {isDark ? <IconSun className="size-3.5" /> : <IconMoon className="size-3.5" />}
      </span>
    </button>
  )
}

// ── Component ─────────────────────────────────────────────────────────────────
export function SiteNavbar() {
  const { user, isLoading, signOut } = useAuth()
  const [menuOpen, setMenuOpen] = useState(false)
  const [authOpen, setAuthOpen] = useState(false)

  const displayName =
    user?.displayName?.split(' ')[0] ??
    user?.email?.split('@')[0] ??
    'Guest'

  const avatarInitial = displayName.charAt(0).toUpperCase()

  return (
    <>
      <header className="sticky top-0 z-50 glass-nav animate-fade-in-up">
        <nav className="mx-auto flex h-16 max-w-5xl items-center justify-between px-6">
          {/* Left: logo */}
          <Link href="/" className="flex items-center gap-3 group">
            <span className="flex size-8 items-center justify-center rounded-md bg-muted text-foreground border border-border group-hover:bg-accent transition-colors">
              <Brain className="size-5" strokeWidth={2.5} />
            </span>
            <div className="flex items-baseline">
              <span className="text-xs font-semibold tracking-widest text-foreground">
                MIND GAMES
              </span>
              <span className="text-xs text-muted-foreground font-mono ml-2 opacity-80">
                by Kuro
              </span>
            </div>
          </Link>

          {/* Right: language toggle + social hub + theme toggle + auth */}
          <div className="flex items-center gap-2">
            <LanguageToggle />
            <SocialHub />
            <ThemeToggle />

            {isLoading ? (
              <div className="h-8 w-20 animate-pulse rounded bg-secondary" />
            ) : user ? (
              <div className="relative">
                <button
                  type="button"
                  id="user-menu-button"
                  onClick={() => setMenuOpen((o) => !o)}
                  aria-expanded={menuOpen}
                  aria-haspopup="menu"
                  aria-controls="user-menu"
                  className="flex items-center gap-2 rounded border border-border bg-card py-1 pr-2 pl-1 transition-colors hover:bg-muted subtle-hover-card"
                >
                  {user.photoURL ? (
                    <div className="relative size-6 overflow-hidden rounded bg-background">
                      <Image src={user.photoURL} alt={displayName} fill className="object-cover" />
                    </div>
                  ) : (
                    <span className="flex size-6 items-center justify-center rounded bg-primary text-primary-foreground font-semibold text-[10px]">
                      {avatarInitial}
                    </span>
                  )}
                  <span className="hidden text-xs font-medium text-foreground sm:inline">
                    {displayName}
                  </span>
                  <IconChevronDown
                    className={`size-3 text-muted-foreground transition-transform duration-300 ${menuOpen ? 'rotate-180' : ''}`}
                  />
                </button>

                {menuOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-40 bg-transparent"
                      onClick={() => setMenuOpen(false)}
                    />
                    <div
                      id="user-menu"
                      role="menu"
                      aria-labelledby="user-menu-button"
                      className="absolute right-0 z-50 mt-2 w-48 overflow-hidden rounded-md border border-border bg-popover p-1 shadow-sm"
                    >
                      <div className="px-3 py-2 border-b border-border mb-1">
                        <p className="text-xs font-medium text-foreground truncate">{displayName}</p>
                        <p className="text-[11px] text-muted-foreground truncate">{user.email}</p>
                      </div>
                      <MenuItem icon={<IconUser className="size-3.5" />} label="Profile" href="/profile" onClick={() => setMenuOpen(false)} />
                      <MenuItem icon={<IconSettings className="size-3.5" />} label="Settings" href="/settings" onClick={() => setMenuOpen(false)} />
                      <div className="my-1 h-px bg-border" />
                      <MenuItem
                        icon={<IconLogOut className="size-3.5" />}
                        label="Log out"
                        danger
                        onClick={async () => {
                          setMenuOpen(false)
                          await signOut()
                        }}
                      />
                    </div>
                  </>
                )}
              </div>
            ) : (
              <button
                type="button"
                id="sign-in-button"
                onClick={() => setAuthOpen(true)}
                className="flex items-center gap-2 rounded bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground subtle-active-button hover:opacity-90 transition-opacity"
              >
                <IconLogIn className="size-3.5" />
                Sign In
              </button>
            )}
          </div>
        </nav>
      </header>

      <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} />
    </>
  )
}

function MenuItem({
  icon,
  label,
  danger,
  onClick,
  href,
}: {
  icon: React.ReactNode
  label: string
  danger?: boolean
  onClick?: () => void
  href?: string
}) {
  const content = (
    <>
      {icon}
      {label}
    </>
  )
  const className = `flex w-full items-center gap-2.5 rounded-sm px-2.5 py-1.5 text-left text-xs transition-colors duration-200 hover:bg-muted ${
        danger ? 'text-destructive-foreground' : 'text-foreground'
      }`
  
  if (href) {
    return (
      <Link href={href} onClick={onClick} className={className}>
        {content}
      </Link>
    )
  }

  return (
    <button
      type="button"
      role="menuitem"
      onClick={onClick}
      className={className}
    >
      {content}
    </button>
  )
}
