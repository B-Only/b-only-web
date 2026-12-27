import { Skeleton } from '@/shared/ui'

/** 모임 고르기 시트의 불러오는 중 */
export const GroupRowsSkeleton = () =>
  [0, 1, 2, 3].map((i) => (
    <div key={i} className="flex h-15 items-center gap-3">
      <Skeleton className="size-10 rounded-full" />
      <Skeleton className="h-4 w-32" />
    </div>
  ))
