import * as React from 'react'
import { cn } from '../../lib/utils'

export function Input({ className, ...props }: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        'h-9 w-full rounded-md bg-field px-3 text-[13px] sm:text-[14px] text-ink placeholder:text-faint transition focus-visible:outline-1 focus-visible:outline-muted',
        className
      )}
      {...props}
    />
  )
}
