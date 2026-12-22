import type { ReactNode } from 'react'
import { Button } from './Button'

/** 데이터가 없을 때 (A 담당 공통 컴포넌트) */
export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon?: ReactNode
  title: string
  description?: string
  action?: ReactNode
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 px-6 py-16 text-center">
      {icon && <div className="mb-3">{icon}</div>}
      <p className="text-body-1 font-semibold text-gray-800">{title}</p>
      {description && <p className="text-body-2 text-gray-500">{description}</p>}
      {action && <div className="mt-3">{action}</div>}
    </div>
  )
}

/** 불러오기 실패 + 다시 시도 (4가지 상태 중 하나, B 담당 공통 컴포넌트) */
export function ErrorState({
  title = '불러오지 못했어요',
  description = '잠시 후 다시 시도해 주세요',
  onRetry,
  retrying,
}: {
  title?: string
  description?: string
  onRetry?: () => void
  retrying?: boolean
}) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center gap-2 px-6 py-16 text-center"
    >
      <p className="text-body-1 font-semibold text-gray-800">{title}</p>
      {description && <p className="text-body-2 text-gray-500">{description}</p>}
      {onRetry && (
        <Button variant="outline" size="md" className="mt-3" loading={retrying} onClick={onRetry}>
          다시 시도
        </Button>
      )}
    </div>
  )
}
