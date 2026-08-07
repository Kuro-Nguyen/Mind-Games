'use client'

import type React from 'react'
import { useState } from 'react'
import { createClient } from '@/supabase/client'

// ── Google SVG ────────────────────────────────────────────────────────────────
function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-[18px]" aria-hidden="true">
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1Z" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.65l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23Z" />
      <path fill="#FBBC05" d="M5.84 14.11a6.6 6.6 0 0 1 0-4.22V7.05H2.18a11 11 0 0 0 0 9.9l3.66-2.84Z" />
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1a11 11 0 0 0-9.82 6.05l3.66 2.84C6.71 7.29 9.14 5.38 12 5.38Z" />
    </svg>
  )
}

// ── Inline SVG Icons (spec-compliant, no Lucide) ──────────────────────────────
function IconX({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}

function IconLoader({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path d="M12 3a9 9 0 1 0 9 9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}

function IconEye({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
      <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.75" />
    </svg>
  )
}

function IconEyeOff({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19M1 1l22 22" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
      <path d="M10.73 10.73A2 2 0 0 0 14 13" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
    </svg>
  )
}

function IconArrowRight({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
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

function IconUserPlus({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <circle cx="10" cy="8" r="3.5" stroke="currentColor" strokeWidth="1.6" />
      <path d="M2 20c0-4 3.6-7 8-7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M19 12v6M16 15h6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  )
}

// ── Types ─────────────────────────────────────────────────────────────────────
type AuthView = 'sign-in' | 'sign-up' | 'verify-email'

interface AuthModalProps {
  open?: boolean
  onClose?: () => void
}

// ── Main Component ────────────────────────────────────────────────────────────
export function AuthModal({ open = true, onClose }: AuthModalProps) {
  const supabase = createClient()

  const [view, setView] = useState<AuthView>('sign-in')

  // Sign-in fields
  const [siUsername, setSiUsername] = useState('')
  const [siPassword, setSiPassword] = useState('')
  const [siShowPw, setSiShowPw] = useState(false)

  // Sign-up fields
  const [suUsername, setSuUsername] = useState('')
  const [suPassword, setSuPassword] = useState('')
  const [suShowPw, setSuShowPw] = useState(false)

  // Loading / error
  const [isGoogleLoading, setIsGoogleLoading] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  if (!open) return null

  function resetForm() {
    setSiUsername('')
    setSiPassword('')
    setSiShowPw(false)
    setSuUsername('')
    setSuPassword('')
    setSuShowPw(false)
    setError(null)
  }

  function switchView(v: AuthView) {
    resetForm()
    setView(v)
  }

  const isAnyLoading = isGoogleLoading || isSubmitting

  // ── Google OAuth ──────────────────────────────────────────────────────────
  async function handleGoogleSignIn() {
    setIsGoogleLoading(true)
    setError(null)
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    })
    if (error) {
      setError(error.message)
      setIsGoogleLoading(false)
    }
  }

  // ── Sign In: username + password ──────────────────────────────────────────
  async function handleSignIn(e: React.FormEvent) {
    e.preventDefault()
    const name = siUsername.trim()
    if (!name || !siPassword) return

    setIsSubmitting(true)
    setError(null)

    // 1. Look up the email for this display_name in public.users (publicly readable)
    const { data: rows, error: lookupErr } = await supabase
      .from('users')
      .select('email')
      .ilike('display_name', name)   // case-insensitive match
      .limit(1)

    if (lookupErr || !rows || rows.length === 0) {
      setIsSubmitting(false)
      setError('No account found with that username.')
      return
    }

    const email = rows[0].email

    // 2. Sign in with the resolved email + password
    const { error: authErr } = await supabase.auth.signInWithPassword({
      email,
      password: siPassword,
    })

    setIsSubmitting(false)
    if (authErr) {
      if (
        authErr.message.toLowerCase().includes('invalid login') ||
        authErr.message.toLowerCase().includes('invalid credentials')
      ) {
        setError('Incorrect password. Please try again.')
      } else {
        setError(authErr.message)
      }
    } else {
      onClose?.()
    }
  }

  // ── Sign Up: username + password ──────────────────────────────────
  async function handleSignUp(e: React.FormEvent) {
    e.preventDefault()
    const name = suUsername.trim()
    if (!name || !suPassword) return

    if (name.length < 2) {
      setError('Username must be at least 2 characters.')
      return
    }
    if (suPassword.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }

    setIsSubmitting(true)
    setError(null)

    // Check if username is already taken (public.users is readable by all)
    const { data: existing } = await supabase
      .from('users')
      .select('id')
      .ilike('display_name', name)
      .limit(1)

    if (existing && existing.length > 0) {
      setIsSubmitting(false)
      setError('That username is already taken. Please choose another.')
      return
    }

    // Create the account using a dummy email
    const dummyEmail = `${name.replace(/[^a-zA-Z0-9]/g, '').toLowerCase() || 'user'}@dummy.mindgames.local`
    
    const { error: signUpErr } = await supabase.auth.signUp({
      email: dummyEmail,
      password: suPassword,
      options: {
        data: {
          full_name: name,
          display_name: name,
        },
      },
    })

    setIsSubmitting(false)
    if (signUpErr) {
      if (signUpErr.message.toLowerCase().includes('already registered')) {
        setError('This username is already registered. Try signing in instead.')
      } else {
        setError(signUpErr.message)
      }
    } else {
      // If "Confirm email" is disabled in Supabase, they are now logged in.
      onClose?.()
    }
  }


  // ── Main Auth Screen ──────────────────────────────────────────────────────
  return (
    <Backdrop onClose={onClose}>
      <ModalCard onClose={onClose}>
        {/* Heading */}
        <div className="mb-5 space-y-1 text-center">
          <h2
            id="auth-modal-title"
            className="text-xl font-semibold tracking-tight text-foreground"
          >
            {view === 'sign-in' ? 'Welcome back' : 'Create your account'}
          </h2>
          <p className="text-sm text-muted-foreground">
            {view === 'sign-in'
              ? 'Sign in with your username and password.'
              : 'Pick a username — saving progress and playing with friends.'}
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="mb-5 flex rounded-lg border border-border bg-secondary/50 p-1">
          <TabButton
            active={view === 'sign-in'}
            onClick={() => switchView('sign-in')}
            icon={<IconLogIn className="size-3.5" />}
            label="Sign In"
          />
          <TabButton
            active={view === 'sign-up'}
            onClick={() => switchView('sign-up')}
            icon={<IconUserPlus className="size-3.5" />}
            label="Create Account"
          />
        </div>

        {/* Error banner */}
        {error && (
          <div className="mb-4 rounded-lg border border-[var(--pastel-red-fg)]/20 bg-[var(--pastel-red)] px-3 py-2 text-sm text-[var(--pastel-red-fg)]">
            {error}
          </div>
        )}

        {/* Google OAuth */}
        <button
          type="button"
          onClick={handleGoogleSignIn}
          disabled={isAnyLoading}
          className="flex w-full items-center justify-center gap-3 rounded-lg border border-border bg-secondary/60 px-4 py-2.5 text-sm font-medium text-foreground transition-all duration-150 hover:border-border/80 hover:bg-secondary active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isGoogleLoading ? <IconLoader className="size-[18px] animate-spin" /> : <GoogleIcon />}
          {isGoogleLoading ? 'Redirecting...' : 'Continue with Google'}
        </button>

        {/* Divider */}
        <div className="my-4 flex items-center gap-3">
          <span className="h-px flex-1 bg-border" />
          <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">or</span>
          <span className="h-px flex-1 bg-border" />
        </div>

        {/* ── Sign In Form ── */}
        {view === 'sign-in' && (
          <form onSubmit={handleSignIn} className="space-y-3">
            <Field
              id="si-username"
              label="Username"
              type="text"
              autoComplete="username"
              placeholder="Your account name"
              value={siUsername}
              onChange={setSiUsername}
              disabled={isAnyLoading}
            />
            <PasswordField
              id="si-password"
              label="Password"
              autoComplete="current-password"
              placeholder="Your password"
              value={siPassword}
              onChange={setSiPassword}
              show={siShowPw}
              onToggleShow={() => setSiShowPw((s) => !s)}
              disabled={isAnyLoading}
            />
            <button
              type="submit"
              disabled={isAnyLoading || !siUsername.trim() || !siPassword}
              className="mt-1 flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-all duration-150 hover:opacity-90 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? <IconLoader className="size-4 animate-spin" /> : <IconArrowRight className="size-4" />}
              {isSubmitting ? 'Signing in...' : 'Sign In'}
            </button>
          </form>
        )}

        {/* ── Sign Up Form ── */}
        {view === 'sign-up' && (
          <form onSubmit={handleSignUp} className="space-y-3">
            <Field
              id="su-username"
              label="Username"
              type="text"
              autoComplete="username"
              placeholder="CoolPlayer99"
              value={suUsername}
              onChange={setSuUsername}
              disabled={isAnyLoading}
              hint="Min 2 characters · shown to other players"
            />
            <PasswordField
              id="su-password"
              label="Password"
              autoComplete="new-password"
              placeholder="Min 6 characters"
              value={suPassword}
              onChange={setSuPassword}
              show={suShowPw}
              onToggleShow={() => setSuShowPw((s) => !s)}
              disabled={isAnyLoading}
            />
            <button
              type="submit"
              disabled={isAnyLoading || !suUsername.trim() || suPassword.length < 6}
              className="mt-1 flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-all duration-150 hover:opacity-90 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? <IconLoader className="size-4 animate-spin" /> : <IconUserPlus className="size-4" />}
              {isSubmitting ? 'Creating account...' : 'Create Account'}
            </button>
          </form>
        )}

        <p className="mt-5 text-center text-xs text-muted-foreground">
          By continuing you agree to play fair and respect all opponents.
        </p>
      </ModalCard>
    </Backdrop>
  )
}

// ── Sub-components ────────────────────────────────────────────────────────────

function Backdrop({ children, onClose }: { children: React.ReactNode; onClose?: () => void }) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      onClick={onClose}
    >
      {children}
    </div>
  )
}

function ModalCard({ children, onClose }: { children: React.ReactNode; onClose?: () => void }) {
  return (
    <div
      className="relative w-full max-w-[420px] rounded-lg border border-border bg-card p-7 shadow-[0_4px_24px_rgba(0,0,0,0.35)]"
      onClick={(e) => e.stopPropagation()}
    >
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Close auth modal"
          className="absolute right-4 top-4 flex size-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
        >
          <IconX className="size-4" />
        </button>
      )}
      {children}
    </div>
  )
}

function TabButton({
  active, onClick, icon, label,
}: {
  active: boolean
  onClick: () => void
  icon: React.ReactNode
  label: string
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex flex-1 items-center justify-center gap-1.5 rounded px-3 py-2 text-xs font-semibold transition-all duration-200 ${
        active ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
      }`}
    >
      {icon}
      {label}
    </button>
  )
}

function Field({
  id, label, type, autoComplete, placeholder, value, onChange, disabled, hint,
}: {
  id: string
  label: string
  type: string
  autoComplete?: string
  placeholder?: string
  value: string
  onChange: (v: string) => void
  disabled?: boolean
  hint?: string
}) {
  return (
    <div className="space-y-1">
      <label htmlFor={id} className="text-xs font-medium text-muted-foreground">
        {label}
      </label>
      <input
        id={id}
        type={type}
        autoComplete={autoComplete}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        required
        className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/60 transition-colors duration-150 focus:border-foreground/30 focus:outline-none focus:ring-2 focus:ring-foreground/10 disabled:opacity-50"
      />
      {hint && <p className="text-[11px] text-muted-foreground/70">{hint}</p>}
    </div>
  )
}

function PasswordField({
  id, label, autoComplete, placeholder, value, onChange, show, onToggleShow, disabled,
}: {
  id: string
  label: string
  autoComplete?: string
  placeholder?: string
  value: string
  onChange: (v: string) => void
  show: boolean
  onToggleShow: () => void
  disabled?: boolean
}) {
  return (
    <div className="space-y-1">
      <label htmlFor={id} className="text-xs font-medium text-muted-foreground">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          type={show ? 'text' : 'password'}
          autoComplete={autoComplete}
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          disabled={disabled}
          required
          className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 pr-10 text-sm text-foreground placeholder:text-muted-foreground/60 transition-colors duration-150 focus:border-foreground/30 focus:outline-none focus:ring-2 focus:ring-foreground/10 disabled:opacity-50"
        />
        <button
          type="button"
          onClick={onToggleShow}
          aria-label={show ? 'Hide password' : 'Show password'}
          tabIndex={-1}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground"
        >
          {show ? <IconEyeOff className="size-4" /> : <IconEye className="size-4" />}
        </button>
      </div>
    </div>
  )
}
