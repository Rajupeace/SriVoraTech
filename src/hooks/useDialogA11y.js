import { useEffect, useRef } from 'react'

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'textarea:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  '[tabindex]:not([tabindex="-1"])'
].join(', ')

/**
 * Provides Escape-to-close, body scroll lock, focus trapping, and focus restoration for accessible modals/drawers.
 */
export function useDialogA11y({ isOpen, onClose, initialFocusRef = null, returnFocusRef = null, lockScroll = true }) {
  const dialogRef = useRef(null)
  const triggerRef = useRef(null)
  const wasOpenRef = useRef(false)

  useEffect(() => {
    if (isOpen) {
      if (!wasOpenRef.current) {
        const active = document.activeElement instanceof HTMLElement ? document.activeElement : null
        triggerRef.current = active && active !== document.body ? active : (returnFocusRef?.current || null)
      }
      wasOpenRef.current = true

      let prevOverflow = ''
      if (lockScroll) {
        prevOverflow = document.body.style.overflow
        document.body.style.overflow = 'hidden'
      }

      const focusTarget = () => {
        if (initialFocusRef?.current instanceof HTMLElement) {
          initialFocusRef.current.focus()
          return
        }
        const root = dialogRef.current
        if (!root) return
        const focusables = root.querySelectorAll(FOCUSABLE_SELECTOR)
        if (focusables.length > 0 && focusables[0] instanceof HTMLElement) {
          focusables[0].focus()
        } else if (root instanceof HTMLElement) {
          root.focus()
        }
      }

      const raf = requestAnimationFrame(focusTarget)

      const handleKeyDown = (e) => {
        if (e.key === 'Escape') {
          e.stopPropagation()
          onClose?.()
          return
        }

        if (e.key === 'Tab' && dialogRef.current) {
          const focusables = Array.from(dialogRef.current.querySelectorAll(FOCUSABLE_SELECTOR)).filter(
            (el) => el instanceof HTMLElement && el.offsetParent !== null
          )
          if (focusables.length === 0) {
            e.preventDefault()
            return
          }
          const first = focusables[0]
          const last = focusables[focusables.length - 1]
          if (e.shiftKey) {
            if (document.activeElement === first || !dialogRef.current.contains(document.activeElement)) {
              e.preventDefault()
              last.focus()
            }
          } else if (document.activeElement === last || !dialogRef.current.contains(document.activeElement)) {
            e.preventDefault()
            first.focus()
          }
        }
      }

      document.addEventListener('keydown', handleKeyDown)
      return () => {
        cancelAnimationFrame(raf)
        document.removeEventListener('keydown', handleKeyDown)
        if (lockScroll) {
          document.body.style.overflow = prevOverflow
        }
      }
    }

    if (wasOpenRef.current) {
      wasOpenRef.current = false
      const restoreTarget =
        (triggerRef.current && triggerRef.current.isConnected && triggerRef.current) ||
        (returnFocusRef?.current && returnFocusRef.current.isConnected && returnFocusRef.current) ||
        null
      if (restoreTarget) {
        restoreTarget.focus()
      }
    }
  }, [isOpen, onClose, initialFocusRef, returnFocusRef, lockScroll])

  return { dialogRef }
}

export default useDialogA11y
