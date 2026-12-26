import { useEffect, useRef, useState, type ReactNode } from 'react'
import { cn } from '../../lib/utils'

const EXIT_MS = 180

const SIZES = {
  sm: 'max-w-sm sm:max-w-md',
  md: 'max-w-md sm:max-w-2xl',
  lg: 'max-w-lg sm:max-w-3xl',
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
        'fixed inset-0 z-50 flex items-center justify-center bg-[var(--overlay)] px-6 backdrop-blur-md',
        closing ? 'dialog-backdrop-out' : 'animate-fade'
      )}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={label}
        onClick={(e) => e.stopPropagation()}
        className={cn(
          'w-full rounded-2xl border border-line bg-panel p-6 shadow-2xl sm:p-10',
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
      <p className="font-mono text-[16px] uppercase tracking-wider text-faint sm:text-[19px]">
        {label}
      </p>
      <button
        type="button"
        onClick={onClose}
        className="text-[17px] text-muted transition-colors hover:text-ink sm:text-[20px]"
      >
        Close
      </button>
    </div>
  )
}
