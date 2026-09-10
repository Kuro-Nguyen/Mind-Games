'use client'

import { useEffect, useRef } from 'react'

interface ConfirmModalProps {
  /** Whether the modal is visible */
  open: boolean
  /** Heading text shown in the modal */
  title: string
  /** Body copy describing the action */
  description: string
  /** Label for the destructive / confirm action button */
  confirmLabel?: string
  /** Label for the safe-exit / cancel button */
  cancelLabel?: string
  /** Called when the user confirms the action */
  onConfirm: () => void
  /** Called when the user cancels or dismisses the modal */
  onCancel: () => void
}

/**
 * ConfirmModal — generic, accessible overlay dialog.
 *
 * Accessibility features:
 *  - role="dialog" + aria-modal="true"
 *  - aria-labelledby / aria-describedby wired to heading & body
 *  - Closes on Escape keydown or backdrop click
 *  - autoFocus on Cancel so the keyboard-safe default is "do nothing"
 */
export function ConfirmModal({
  open,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  onConfirm,
  onCancel,
}: ConfirmModalProps) {
  const cancelRef = useRef<HTMLButtonElement>(null)

  /* ── Escape-to-close ───────────────────────────────────────────────────── */
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onCancel])

  /* ── Focus management ──────────────────────────────────────────────────── */
  useEffect(() => {
    if (open) {
      // Small timeout lets the DOM paint before we focus
      const id = setTimeout(() => cancelRef.current?.focus(), 30)
      return () => clearTimeout(id)
    }
  }, [open])

  if (!open) return null

  return (
    /* ── Backdrop ─────────────────────────────────────────────────────────── */
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4"
      aria-hidden="false"
    >
      {/* Semi-transparent scrim — click to cancel */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onCancel}
        aria-hidden="true"
      />

      {/* ── Dialog panel ──────────────────────────────────────────────────── */}
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-modal-title"
        aria-describedby="confirm-modal-desc"
        className="relative z-10 w-full max-w-sm rounded-xl border border-border bg-card p-6 shadow-2xl"
      >
        {/* Title */}
        <h2
          id="confirm-modal-title"
          className="text-base font-semibold text-foreground"
        >
          {title}
        </h2>

        {/* Description */}
        <p
          id="confirm-modal-desc"
          className="mt-2 text-sm leading-relaxed text-muted-foreground"
        >
          {description}
        </p>

        {/* Actions */}
        <div className="mt-6 flex justify-end gap-3">
          {/* Cancel — receives focus so keyboard-safe default is "do nothing" */}
          <button
            ref={cancelRef}
            type="button"
            onClick={onCancel}
            className="rounded-lg border border-border bg-transparent px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
          >
            {cancelLabel}
          </button>

          {/* Confirm — visually distinct destructive action */}
          <button
            type="button"
            onClick={onConfirm}
            className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-red-700 dark:bg-red-500 dark:hover:bg-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500/60"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}
