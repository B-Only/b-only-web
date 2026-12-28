import type { ButtonHTMLAttributes } from 'react'
import { cn } from '@/shared/lib/cn'
import { Spinner } from './Spinner'

type Variant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'cta'
type Size = 'lg' | 'md' | 'sm'

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: Size
  /** 양 끝이 둥근 알약 모양 */
  pill?: boolean
  fullWidth?: boolean
  /** 처리 중이면 스피너를 보여주고 다시 못 누르게 해요 (4가지 상태 중 "버튼 스피너") */
  loading?: boolean
}

const variantClass: Record<Variant, string> = {
  primary:
    'bg-blue-normal-hover text-primary-foreground active:bg-blue-normal-active disabled:bg-primary-disabled aria-busy:disabled:bg-primary', // 처리 중에는 흐려지지 않아요 (1-7-7a)
  /** 장소 카드의 주 버튼 */
  cta: 'bg-primary text-primary-foreground active:bg-blue-normal-hover disabled:bg-gray-200 disabled:text-gray-500',
  secondary: 'bg-gray-100 text-gray-900 active:bg-gray-200 disabled:opacity-40',
  outline: 'border border-gray-300 bg-bg text-gray-900 active:bg-gray-100 disabled:opacity-40',
  ghost: 'bg-transparent text-gray-700 disabled:opacity-40',
  danger: 'border border-[#d1a4a1] bg-bg text-[#c23138] active:bg-gray-100 disabled:opacity-40',
}

const sizeClass: Record<Size, string> = {
  lg: 'h-12 px-5 text-body-1 font-bold',
  md: 'h-10 px-5 text-body-2 font-bold',
  sm: 'h-8 px-3 text-caption font-medium',
}

export function Button({
  variant = 'primary',
  size = 'lg',
  pill,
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
        'inline-flex items-center justify-center gap-2 transition-colors disabled:cursor-not-allowed',
        pill ? 'rounded-full' : 'rounded-button',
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
