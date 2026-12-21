import { cn } from '@/shared/lib/cn'

/** 불러오는 중 자리 표시 (4가지 상태 중 "스켈레톤"). 크기는 className 으로 정해요. */
export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden className={cn('animate-pulse rounded-md bg-gray-200', className)} />
}
