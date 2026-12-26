import * as React from 'react'
import { cn } from '../../lib/utils'

export function Input({ className, ...props }: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        'h-14 w-full rounded-lg bg-field px-4 text-[19px] sm:text-[21px] text-ink placeholder:text-faint transition focus-visible:outline-1 focus-visible:outline-muted',
        className
      )}
      {...props}
    />
  )
}
