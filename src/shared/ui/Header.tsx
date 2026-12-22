import type { ReactNode } from 'react'
import { useNavigate } from 'react-router'
import { ChevronLeftIcon } from './icons'

export interface HeaderProps {
  title?: ReactNode
  /** true 면 왼쪽에 뒤로 가기 버튼 */
  back?: boolean
  onBack?: () => void
  right?: ReactNode
}

/** 화면 위 헤더 (B 담당 공통 컴포넌트) */
export function Header({ title, back, onBack, right }: HeaderProps) {
  const navigate = useNavigate()

  return (
    <header className="border-line bg-bg sticky top-0 z-30 flex h-14 shrink-0 items-center gap-1 border-b px-2 pt-[env(safe-area-inset-top)]">
      <div className="flex w-12 justify-start">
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
      <h1 className="text-body-1 flex-1 truncate text-center font-semibold">{title}</h1>
      <div className="flex w-12 justify-end">{right}</div>
    </header>
  )
}
