import type { ReactNode } from 'react'
import { useOnline } from '@/shared/lib/useOnline'
import { Button } from './Button'
import { LoadErrorArt, OfflineArt } from './icons'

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
    <div className="flex flex-col items-center justify-center gap-1 px-6 py-16 text-center">
      {icon && <div className="mb-1">{icon}</div>}
      <p className="text-body-1 font-bold text-gray-900">{title}</p>
      {description && (
        <p className="text-caption whitespace-pre-line text-gray-700">{description}</p>
      )}
      {action && <div className="mt-3">{action}</div>}
    </div>
  )
}

/**
 * 불러오기 실패 + 다시 시도 (4가지 상태 중 하나, B 담당 공통 컴포넌트)
 * 인터넷이 끊겨 있으면 문구와 그림이 연결 안내로 바뀌어요 (P-예외-09).
 */
export function ErrorState({
  icon = <LoadErrorArt className="size-24" />,
  title = '불러오지 못했어요',
  description = '잠시 후 다시 시도해 주세요',
  onRetry,
  retrying,
}: {
  icon?: ReactNode
  title?: string
  description?: string
  onRetry?: () => void
  retrying?: boolean
}) {
  const online = useOnline()
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center gap-1 px-6 py-16 text-center"
    >
      <div className="mb-1">{online ? icon : <OfflineArt className="size-24" />}</div>
      <p className="text-body-1 font-bold text-gray-900">
        {online ? title : '인터넷 연결을 확인해 주세요'}
      </p>
      <p className="text-caption text-gray-700">
        {online ? description : '연결되면 다시 시도할 수 있어요'}
      </p>
      {onRetry && (
        <Button
          variant="outline"
          size="md"
          pill
          className="mt-4"
          loading={retrying}
          onClick={onRetry}
        >
          다시 시도
        </Button>
      )}
    </div>
  )
}
