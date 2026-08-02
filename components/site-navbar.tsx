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
      <header className="sticky top-0 z-50 border-b border-border bg-background/80 backdrop-blur-xl">
        <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
          {/* Left: logo */}
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex size-8 items-center justify-center rounded-lg bg-neon-cyan/12 text-neon-cyan">
              <Brain className="size-5" />
            </span>
            <span className="text-sm font-bold tracking-[0.2em] text-foreground">
              MIND GAMES
            </span>
          </Link>



          {/* Right: auth state */}
          {isLoading ? (
            /* Skeleton while session loads */
            <div className="h-9 w-24 animate-pulse rounded-full bg-secondary" />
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
                className="flex items-center gap-2 rounded-full border border-border bg-card py-1 pr-2 pl-1 transition-all duration-300 hover:border-neon-cyan/40"
              >
                <span className="flex size-8 items-center justify-center rounded-full bg-neon-cyan text-primary-foreground font-semibold text-sm">
                  {avatarInitial}
                </span>
                <span className="hidden text-sm font-medium text-foreground sm:inline">
                  {displayName}
                </span>
                <ChevronDown
                  className={`size-4 text-muted-foreground transition-transform duration-300 ${menuOpen ? 'rotate-180' : ''}`}
                />
              </button>

              {menuOpen && (
                <>
                  {/* Click-away overlay */}
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setMenuOpen(false)}
                  />
                  <div
                    id="user-menu"
                    role="menu"
                    aria-labelledby="user-menu-button"
                    className="absolute right-0 z-50 mt-2 w-48 overflow-hidden rounded-xl border border-border bg-popover p-1.5 shadow-2xl shadow-black/40"
                  >
                    <div className="px-3 py-2 border-b border-border mb-1">
                      <p className="text-xs font-medium text-foreground truncate">{displayName}</p>
                      <p className="text-[11px] text-muted-foreground truncate">{user.email}</p>
                    </div>
                    <MenuItem icon={<User className="size-4" />} label="Profile" />
                    <MenuItem icon={<Settings className="size-4" />} label="Settings" />
                    <div className="my-1 h-px bg-border" />
                    <MenuItem
                      icon={<LogOut className="size-4" />}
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
              className="flex items-center gap-2 rounded-full border border-neon-cyan/30 bg-neon-cyan/10 px-4 py-2 text-sm font-medium text-neon-cyan transition-all duration-300 hover:border-neon-cyan/60 hover:bg-neon-cyan/15"
            >
              <LogIn className="size-4" />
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
      className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm transition-colors duration-200 hover:bg-muted ${
        danger ? 'text-neon-rose' : 'text-foreground'
      }`}
    >
      {icon}
      {label}
    </button>
  )
}
