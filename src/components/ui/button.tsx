import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '../../lib/utils'

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 rounded-full font-medium transition duration-150 hover:scale-[1.04] active:scale-[0.98] focus-visible:outline-1 focus-visible:outline-faint disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        default: 'bg-field text-ink hover:bg-pill',
        accent: 'bg-accent text-white hover:bg-accent-hover',
        ghost: 'text-muted hover:text-ink',
      },
      size: {
        default: 'h-12 px-5 text-[18px] sm:text-[21px]',
        sm: 'h-11 px-4 text-[17px] sm:text-[20px]',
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
