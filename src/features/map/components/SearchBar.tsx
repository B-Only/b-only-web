import type { ReactNode } from 'react'
import { cn } from '@/shared/lib/cn'
import { ChevronLeftIcon } from '@/shared/ui'

/** 검색 화면들의 위쪽 막대 : ‹ + 내용 */
export const SearchBar = ({
  onBack,
  className,
  children,
}: {
  onBack: () => void
  className?: string
  children: ReactNode
}) => (
  <div className={cn('flex h-11 w-full shrink-0 items-center rounded-full', className)}>
    <button
      type="button"
      aria-label="뒤로 가기"
      onClick={onBack}
      className="flex size-11 shrink-0 items-center justify-center"
    >
      <ChevronLeftIcon className="size-[19px]" />
    </button>
    {children}
  </div>
)
