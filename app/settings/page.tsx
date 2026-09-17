'use client'

import { useState } from 'react'
import { useAuth } from '@/components/auth-provider'
import { useUserSettings } from '@/hooks/useUserSettings'
import { useTheme } from 'next-themes'
import { updatePassword, deleteUser, EmailAuthProvider, reauthenticateWithCredential } from 'firebase/auth'
import { AlertCircle, LogOut, Check, Moon, Sun, Settings2, ShieldAlert, ArrowLeft, Shield, FileText, Scale } from 'lucide-react'
import Link from 'next/link'
import { dictionaries } from '@/lib/locales'

// Simple Switch Component
function Switch({ checked, onCheckedChange }: { checked: boolean; onCheckedChange: (checked: boolean) => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onCheckedChange(!checked)}
      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background ${checked ? 'bg-primary' : 'bg-input'
        }`}
    >
      <span
        className={`pointer-events-none block h-5 w-5 rounded-full bg-background shadow-lg ring-0 transition-transform ${checked ? 'translate-x-5' : 'translate-x-0'
          }`}
      />
    </button>
  )
}

export default function SettingsPage() {
  const { user, signOut } = useAuth()
  const { settings, updateSettings, isLoading } = useUserSettings()
  const { theme, setTheme } = useTheme()
  const dict = dictionaries[settings.language].settings

  const [toastMessage, setToastMessage] = useState<{ type: 'error' | 'success', text: string } | null>(null)

  // Password state
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false)
  const [newPassword, setNewPassword] = useState('')
  const [passwordLoading, setPasswordLoading] = useState(false)

  // Delete state
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false)
  const [deleteLoading, setDeleteLoading] = useState(false)

  const showToast = (type: 'error' | 'success', text: string) => {
    setToastMessage({ type, text })
    setTimeout(() => setToastMessage(null), 5000)
  }

  const handleThemeChange = (newTheme: 'system' | 'light' | 'dark') => {
    setTheme(newTheme)
    updateSettings({ theme: newTheme })
  }

  const handleLanguageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    updateSettings({ language: e.target.value as 'en' | 'vi' })
  }

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user || passwordLoading || !newPassword) return

    setPasswordLoading(true)
    try {
      await updatePassword(user, newPassword)
      showToast('success', 'Password updated successfully')
      setIsPasswordModalOpen(false)
      setNewPassword('')
    } catch (error: any) {
      if (error.code === 'auth/requires-recent-login') {
        showToast('error', 'Security risk: Please log out and log back in before updating your password.')
      } else {
        showToast('error', error.message || 'Failed to update password')
      }
    } finally {
      setPasswordLoading(false)
    }
  }

  const handleDeleteAccount = async () => {
    if (!user || deleteLoading) return

    setDeleteLoading(true)
    try {
      await deleteUser(user)
      // On success, Firebase auth state change will automatically redirect if protected
    } catch (error: any) {
      if (error.code === 'auth/requires-recent-login') {
        showToast('error', 'Security risk: Please log out and log back in before deleting your account.')
        setIsDeleteModalOpen(false)
      } else {
        showToast('error', error.message || 'Failed to delete account')
      }
      setDeleteLoading(false)
    }
  }

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center p-4">
        <div className="animate-pulse text-muted-foreground">Loading settings...</div>
      </div>
    )
  }

  return (
    <div className="container mx-auto max-w-3xl px-4 py-12">
      <div className="mb-8 flex items-center gap-4">
        <Link href="/" className="flex items-center text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="mr-1 size-4" />
          {dict.backToHome}
        </Link>
      </div>

      <div className="mb-8 flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">{dict.title}</h1>
      </div>

      <div className="space-y-8">

        {/* Section A: Appearance & Localization */}
        <section className="rounded-xl border border-border bg-card p-6 shadow-sm">
          <div className="mb-4 flex items-center gap-2 border-b border-border pb-4">
            <Settings2 className="h-5 w-5 text-primary" />
            <h2 className="text-xl font-semibold">{dict.appearance}</h2>
          </div>

          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium text-foreground">{dict.themeTitle}</h3>
                <p className="text-sm text-muted-foreground">{dict.themeDesc}</p>
              </div>
              <div className="flex items-center gap-2 rounded-lg border border-border p-1">
                {(['light', 'dark', 'system'] as const).map((t) => (
                  <button
                    key={t}
                    onClick={() => handleThemeChange(t)}
                    className={`flex items-center gap-2 rounded-md px-3 py-1.5 text-sm font-medium capitalize transition-colors ${settings.theme === t
                        ? 'bg-primary text-primary-foreground shadow'
                        : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                      }`}
                  >
                    {t === 'light' && <Sun className="h-4 w-4" />}
                    {t === 'dark' && <Moon className="h-4 w-4" />}
                    {t === 'system' && <Settings2 className="h-4 w-4" />}
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium text-foreground">{dict.languageTitle}</h3>
                <p className="text-sm text-muted-foreground">{dict.languageDesc}</p>
              </div>
              <select
                value={settings.language}
                onChange={handleLanguageChange}
                className="rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
              >
                <option value="en">English (EN)</option>
                <option value="vi">Tiếng Việt (VI)</option>
              </select>
            </div>
          </div>
        </section>

        {/* Section B: Gameplay */}
        <section className="rounded-xl border border-border bg-card p-6 shadow-sm">
          <div className="mb-4 border-b border-border pb-4">
            <h2 className="text-xl font-semibold">{dict.gameplay}</h2>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-medium text-foreground">{dict.minimalistPipesUiTitle}</h3>
              <p className="text-sm text-muted-foreground">{dict.minimalistPipesUiDesc}</p>
            </div>
            <Switch
              checked={settings.minimalistPipesUi}
              onCheckedChange={(checked) => updateSettings({ minimalistPipesUi: checked })}
            />
          </div>

          <div className="mt-6 flex items-center justify-between">
            <div>
              <h3 className="font-medium text-foreground">{dict.zenModeTitle}</h3>
              <p className="text-sm text-muted-foreground">{dict.zenModeDesc}</p>
            </div>
            <Switch
              checked={settings.hideTimer}
              onCheckedChange={(checked) => updateSettings({ hideTimer: checked })}
            />
          </div>

          <div className="mt-6 flex items-center justify-between">
            <div>
              <h3 className="font-medium text-foreground">{dict.bridgesSwipeModeTitle}</h3>
              <p className="text-sm text-muted-foreground">{dict.bridgesSwipeModeDesc}</p>
            </div>
            <Switch
              checked={settings.bridgesSwipeMode}
              onCheckedChange={(checked) => updateSettings({ bridgesSwipeMode: checked })}
            />
          </div>
        </section>

        {/* Section C: Account (Danger Zone) */}
        <section className="rounded-xl border border-destructive/20 bg-destructive/5 p-6 shadow-sm">
          <div className="mb-4 flex items-center gap-2 border-b border-destructive/20 pb-4">
            <ShieldAlert className="h-5 w-5 text-red-600 dark:text-red-500" />
            <h2 className="text-xl font-bold text-red-600 dark:text-red-500">{dict.account}</h2>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium text-foreground">{dict.changePasswordTitle}</h3>
                <p className="text-sm text-muted-foreground">{dict.changePasswordDesc}</p>
              </div>
              <button
                onClick={() => setIsPasswordModalOpen(true)}
                className="rounded-md bg-secondary px-4 py-2 text-sm font-medium text-secondary-foreground hover:bg-secondary/80"
              >
                {dict.changePasswordBtn}
              </button>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium text-foreground">{dict.deleteAccountTitle}</h3>
                <p className="text-sm text-muted-foreground">{dict.deleteAccountDesc}</p>
              </div>
              <button
                onClick={() => setIsDeleteModalOpen(true)}
                className="rounded-md bg-destructive px-4 py-2 text-sm font-medium text-destructive-foreground hover:bg-destructive/90"
              >
                {dict.deleteAccountBtn}
              </button>
            </div>
          </div>
        </section>

        {/* Section D: Legal & About */}
        <section className="rounded-xl border border-border bg-card p-6 shadow-sm">
          <div className="mb-4 flex items-center gap-2 border-b border-border pb-4">
            <Scale className="h-5 w-5 text-primary" />
            <h2 className="text-xl font-semibold">{dict.legal.sectionTitle}</h2>
          </div>

          <div className="space-y-4">
            <Link href="/privacy" className="flex items-center justify-between group">
              <div className="flex items-center gap-3">
                <Shield className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors" />
                <div>
                  <h3 className="font-medium text-foreground group-hover:text-primary transition-colors">{dict.legal.privacyTitle}</h3>
                  <p className="text-sm text-muted-foreground">{dict.legal.privacyDesc}</p>
                </div>
              </div>
            </Link>

            <div className="h-px bg-border my-2" />

            <Link href="/terms" className="flex items-center justify-between group">
              <div className="flex items-center gap-3">
                <FileText className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors" />
                <div>
                  <h3 className="font-medium text-foreground group-hover:text-primary transition-colors">{dict.legal.termsTitle}</h3>
                  <p className="text-sm text-muted-foreground">{dict.legal.termsDesc}</p>
                </div>
              </div>
            </Link>
          </div>
        </section>

        {/* Section E: Feedback */}
        <section className="rounded-xl border border-border bg-card p-6 shadow-sm">
          <div className="mb-4 flex items-center gap-2 border-b border-border pb-4">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary"><path d="m8 2 1.88 1.88" /><path d="M14.12 3.88 16 2" /><path d="M9 7.13v-1a3.003 3.003 0 1 1 6 0v1" /><path d="M12 20c-3.3 0-6-2.7-6-6v-3a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v3c0 3.3-2.7 6-6 6" /><path d="M12 20v-9" /><path d="M6.53 9C4.6 8.8 3 7.1 3 5" /><path d="M6 13H2" /><path d="M3 21c0-2.1 1.7-3.9 3.8-4" /><path d="M20.97 5c-2 1.8-3.6 3.5-5.5 4" /><path d="M22 13h-4" /><path d="M17.2 17c2.1.1 3.8 1.9 3.8 4" /></svg>
            <h2 className="text-xl font-semibold">{dict.feedback.sectionTitle}</h2>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-medium text-foreground">{dict.feedback.itemTitle}</h3>
              <p className="text-sm text-muted-foreground">{dict.feedback.description}</p>
            </div>
            <a
              href="https://docs.google.com/forms/d/e/1FAIpQLSfutah718DmfeqQk_vm48v9K0E_hhfjTRbgINeLPIPtaOSIrg/viewform?usp=publish-editor"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
            >
              {dict.feedback.button}
            </a>
          </div>
        </section>
      </div>

      {/* Global Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-4 right-4 z-50 animate-in slide-in-from-bottom-5">
          <div className={`flex items-center gap-3 rounded-lg px-4 py-3 shadow-lg ${toastMessage.type === 'error' ? 'bg-destructive text-destructive-foreground' : 'bg-green-600 text-white'
            }`}>
            {toastMessage.type === 'error' ? <AlertCircle className="h-5 w-5" /> : <Check className="h-5 w-5" />}
            <p className="text-sm font-medium">{toastMessage.text}</p>
          </div>
        </div>
      )}

      {/* Change Password Modal */}
      {isPasswordModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-xl border border-border bg-card p-6 shadow-xl animate-in zoom-in-95">
            <h3 className="mb-4 text-xl font-semibold">{dict.changePasswordTitle}</h3>
            <form onSubmit={handleChangePassword}>
              <div className="mb-6 space-y-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-foreground">{dict.newPassword}</label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setIsPasswordModalOpen(false)
                    setNewPassword('')
                  }}
                  className="rounded-md border border-border bg-background px-4 py-2 text-sm font-medium hover:bg-muted"
                >
                  {dict.cancel}
                </button>
                <button
                  type="submit"
                  disabled={passwordLoading || !newPassword}
                  className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
                >
                  {passwordLoading ? dict.updating : dict.savePassword}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Account Modal */}
      {isDeleteModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-xl border border-border bg-card p-6 shadow-xl animate-in zoom-in-95">
            <h3 className="mb-2 text-xl font-semibold text-destructive-foreground flex items-center gap-2">
              <AlertCircle className="h-5 w-5" /> {dict.deleteConfirmTitle}
            </h3>
            <p className="mb-6 text-sm text-muted-foreground">
              {dict.deleteConfirmDesc}
            </p>
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setIsDeleteModalOpen(false)}
                className="rounded-md border border-border bg-background px-4 py-2 text-sm font-medium hover:bg-muted"
              >
                {dict.cancel}
              </button>
              <button
                type="button"
                onClick={handleDeleteAccount}
                disabled={deleteLoading}
                className="rounded-md bg-destructive px-4 py-2 text-sm font-medium text-destructive-foreground hover:bg-destructive/90 disabled:opacity-50"
              >
                {deleteLoading ? dict.deleting : dict.deleteYes}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
