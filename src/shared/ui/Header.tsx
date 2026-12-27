import type { ReactNode } from 'react'
import { useNavigate } from 'react-router'
import { cn } from '@/shared/lib/cn'
import { ChevronLeftIcon } from './icons'

export interface HeaderProps {
  title?: ReactNode
  /** true 면 왼쪽에 뒤로 가기 버튼 */
  back?: boolean
  onBack?: () => void
  right?: ReactNode
  /** left = 제목이 ‹ 바로 옆에 오고 아래 줄이 없어요 (알림 · 알림 설정 · 공지사항) */
  align?: 'center' | 'left'
}

/** 화면 위 헤더 (B 담당 공통 컴포넌트) */
export function Header({ title, back, onBack, right, align = 'center' }: HeaderProps) {
  const navigate = useNavigate()
  const isLeft = align === 'left'

  return (
    <header
      className={cn(
        'bg-bg sticky top-0 z-30 flex h-14 shrink-0 items-center px-2 pt-[env(safe-area-inset-top)]',
        !isLeft && 'border-line gap-1 border-b',
      )}
    >
      <div className={cn('flex justify-start', !isLeft && 'w-12')}>
        {back && (
          <button
            type="button"
            aria-label="뒤로 가기"
            onClick={onBack ?? (() => navigate(-1))}
            className="flex size-10 items-center justify-center rounded-full active:bg-gray-100"
          >
            <ChevronLeftIcon className="size-6" />
          </button>
        )}
      </div>
      <h1
        className={cn('text-body-1 flex-1 truncate font-semibold', isLeft ? 'px-1' : 'text-center')}
      >
        {title}
      </h1>
      <div className={cn('flex justify-end', !isLeft && 'w-12')}>{right}</div>
    </header>
  )
}
