import type { ReactNode } from 'react'
import { cn } from '@/shared/lib/cn'

export interface TermCheckboxProps {
  checked: boolean
  onChange: () => void
  className?: string
  children: ReactNode
}

/** 약관 체크박스. 체크하면 네모가 작아지고 체크 표시가 그려짐 */
export function TermCheckbox({ checked, onChange, className, children }: TermCheckboxProps) {
  return (
    <label className={cn('flex cursor-pointer items-center gap-2', className)}>
      <input type="checkbox" checked={checked} onChange={onChange} className="peer sr-only" />
      <svg
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden
        className="peer-focus-visible:outline-primary size-6 shrink-0 rounded peer-focus-visible:outline-2"
      >
        <rect
          x="4"
          y="4"
          width="16"
          height="16"
          rx="3"
          className={cn(
            'origin-center stroke-gray-400 transition duration-150',
            checked ? 'scale-0 opacity-0' : 'delay-100',
          )}
          strokeWidth="1.5"
        />
        <path
          d="M6 12.5l4 4 8-9"
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={checked ? 0 : 1}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={cn(
            'stroke-gray-900 transition-all duration-200',
            checked ? 'delay-100' : 'opacity-0',
          )}
        />
      </svg>
      {children}
    </label>
  )
}
