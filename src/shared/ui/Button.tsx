import type { ButtonHTMLAttributes } from 'react'
import { cn } from '@/shared/lib/cn'
import { Spinner } from './Spinner'

type Variant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger'
type Size = 'lg' | 'md' | 'sm'

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: Size
  fullWidth?: boolean
  /** 처리 중이면 스피너를 보여주고 다시 못 누르게 해요 (4가지 상태 중 "버튼 스피너") */
  loading?: boolean
}

const variantClass: Record<Variant, string> = {
  primary: 'bg-primary text-primary-foreground',
  secondary: 'bg-gray-100 text-gray-900',
  outline: 'border border-line bg-bg text-gray-900',
  ghost: 'bg-transparent text-gray-700',
  danger: 'bg-danger text-white',
}

const sizeClass: Record<Size, string> = {
  lg: 'h-13 px-5 text-body-1 font-semibold',
  md: 'h-11 px-4 text-body-2 font-semibold',
  sm: 'h-8 px-3 text-caption font-medium',
}

export function Button({
  variant = 'primary',
  size = 'lg',
  fullWidth,
  loading,
  disabled,
  className,
  children,
  type = 'button',
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(
        'rounded-button inline-flex items-center justify-center gap-2 transition-opacity',
        'active:opacity-80 disabled:cursor-not-allowed disabled:opacity-40',
        variantClass[variant],
        sizeClass[size],
        fullWidth && 'w-full',
        className,
      )}
      {...rest}
    >
      {loading ? <Spinner className="size-4" /> : children}
    </button>
  )
}
