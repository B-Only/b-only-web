import { cn } from '@/shared/lib/cn'

/** 불러오는 중 자리 표시 (4가지 상태 중 "스켈레톤"). 크기와 모서리(rounded-*)는 className 으로 정해요. */
export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={cn(
        'animate-pulse bg-gray-200',
        // 둘 다 넣으면 rounded-full 이 rounded-md 에 져서, 정해 준 모서리가 없을 때만 넣어요
        !className?.includes('rounded-') && 'rounded-md',
        className,
      )}
    />
  )
}
