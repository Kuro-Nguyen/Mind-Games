'use client'

import { useState } from 'react'
import { Brain, ChevronDown, User, Settings, LogOut, LogIn } from 'lucide-react'
import Link from 'next/link'
import { useAuth } from '@/components/auth-provider'
import { AuthModal } from '@/components/auth-modal'

export function SiteNavbar() {
  const { user, isLoading, signOut } = useAuth()
  const [menuOpen, setMenuOpen] = useState(false)
  const [authOpen, setAuthOpen] = useState(false)

  // Display name: prefer display_name metadata, fallback to email prefix
  const displayName =
    user?.user_metadata?.full_name?.split(' ')[0] ??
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

          {/* Right: auth state */}
          {isLoading ? (
            /* Skeleton while session loads */
            <div className="h-8 w-20 animate-pulse rounded bg-secondary" />
          ) : user ? (
            /* Logged-in: avatar dropdown */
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
                <span className="flex size-6 items-center justify-center rounded bg-primary text-primary-foreground font-semibold text-[10px]">
                  {avatarInitial}
                </span>
                <span className="hidden text-xs font-medium text-foreground sm:inline">
                  {displayName}
                </span>
                <ChevronDown
                  strokeWidth={2.5}
                  className={`size-3 text-muted-foreground transition-transform duration-300 ${menuOpen ? 'rotate-180' : ''}`}
                />
              </button>

              {menuOpen && (
                <>
                  {/* Click-away overlay */}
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
                    <MenuItem icon={<User className="size-3.5" strokeWidth={2.5} />} label="Profile" />
                    <MenuItem icon={<Settings className="size-3.5" strokeWidth={2.5} />} label="Settings" />
                    <div className="my-1 h-px bg-border" />
                    <MenuItem
                      icon={<LogOut className="size-3.5" strokeWidth={2.5} />}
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
            /* Logged-out: Sign In button */
            <button
              type="button"
              id="sign-in-button"
              onClick={() => setAuthOpen(true)}
              className="flex items-center gap-2 rounded bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground subtle-active-button hover:opacity-90 transition-opacity"
            >
              <LogIn className="size-3.5" strokeWidth={2.5} />
              Sign In
            </button>
          )}
        </nav>
      </header>

      {/* Auth modal — rendered outside the header to avoid z-index conflicts */}
      <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} />
    </>
  )
}

function MenuItem({
  icon,
  label,
  danger,
  onClick,
}: {
  icon: React.ReactNode
  label: string
  danger?: boolean
  onClick?: () => void
}) {
  return (
    <button
      type="button"
      role="menuitem"
      onClick={onClick}
      className={`flex w-full items-center gap-2.5 rounded-sm px-2.5 py-1.5 text-left text-xs transition-colors duration-200 hover:bg-muted ${
        danger ? 'text-destructive-foreground' : 'text-foreground'
      }`}
    >
      {icon}
      {label}
    </button>
  )
}
