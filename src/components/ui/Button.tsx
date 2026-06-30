'use client'

import { clsx } from 'clsx'
import { ButtonHTMLAttributes, forwardRef } from 'react'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost'
  loading?: boolean
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    { variant = 'primary', loading, disabled, children, className, ...props },
    ref
  ) => {
    const base =
      'inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C4522A] disabled:opacity-50 disabled:cursor-not-allowed'
    const variants = {
      primary: 'bg-[#C4522A] text-white hover:bg-[#9E3F1F]',
      secondary: 'border border-[#E8C4A0] text-[#2C1810] hover:bg-[#F2EDE3]',
      ghost: 'text-[#7A4419] hover:bg-[#F2EDE3]',
    }
    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        className={clsx(base, variants[variant], className)}
        {...props}
      >
        {loading && (
          <span
            className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
            aria-hidden
          />
        )}
        {children}
      </button>
    )
  }
)
Button.displayName = 'Button'
