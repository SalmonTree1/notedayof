import { useEffect, useRef, useState, type ReactNode } from 'react'
import { cn } from '../../lib/utils'

const EXIT_MS = 180

const SIZES = {
  sm: 'max-w-[260px] sm:max-w-[320px]',
  md: 'max-w-[320px] sm:max-w-[400px]',
  lg: 'max-w-[340px] sm:max-w-[480px]',
}

// One popup primitive for the whole app. Customize size, label and content;
// `close` plays the exit animation before unmounting.
export function Dialog({
  label,
  size = 'md',
  onClose,
  children,
}: {
  label: string
  size?: keyof typeof SIZES
  onClose: () => void
  children: (close: () => void) => ReactNode
}) {
  const [closing, setClosing] = useState(false)
  const timer = useRef<number | null>(null)

  function close() {
    if (closing) return
    setClosing(true)
    timer.current = window.setTimeout(onClose, EXIT_MS)
  }

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') close()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [closing])

  useEffect(() => () => {
    if (timer.current !== null) clearTimeout(timer.current)
  }, [])

  return (
    <div
      onClick={close}
      className={cn(
        'fixed inset-0 z-50 flex items-center justify-center bg-[var(--overlay)] px-4 backdrop-blur-md',
        closing ? 'dialog-backdrop-out' : 'animate-fade'
      )}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={label}
        onClick={(e) => e.stopPropagation()}
        className={cn(
          'w-full rounded-xl border border-line bg-panel p-5 shadow-2xl sm:p-6',
          SIZES[size],
          closing ? 'dialog-window-out' : 'animate-pop'
        )}
      >
        {children(close)}
      </div>
    </div>
  )
}

export function DialogHeader({ label, onClose }: { label: string; onClose: () => void }) {
  return (
    <div className="flex items-center justify-between">
      <p className="font-mono text-[11px] uppercase tracking-wider text-faint sm:text-[12px]">
        {label}
      </p>
      <button
        type="button"
        onClick={onClose}
        className="text-[12px] text-muted transition-colors hover:text-ink sm:text-[13px]"
      >
        Close
      </button>
    </div>
  )
}
