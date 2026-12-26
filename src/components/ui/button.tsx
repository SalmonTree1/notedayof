import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '../../lib/utils'

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-1.5 rounded-full font-medium transition duration-150 hover:scale-[1.04] active:scale-[0.98] focus-visible:outline-1 focus-visible:outline-faint disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        default: 'bg-field text-ink hover:bg-pill',
        accent: 'bg-accent text-white hover:bg-accent-hover',
        ghost: 'text-muted hover:text-ink',
      },
      size: {
        default: 'h-9 px-4 text-[13px] sm:text-[14px]',
        sm: 'h-8 px-3 text-[12px] sm:text-[13px]',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export function Button({ className, variant, size, ...props }: ButtonProps) {
  return <button className={cn(buttonVariants({ variant, size }), className)} {...props} />
}
