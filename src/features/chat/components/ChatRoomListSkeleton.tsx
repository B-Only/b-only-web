import { Skeleton } from '@/shared/ui'

// 진하게 ↔ 연하게 0.6초 반복 (피그마 2-1 · 채팅 목록 불러오는 중). 공통 Skeleton 은 2초라 여기서만 바꿔요
const PULSE = '[animation-duration:0.6s]'

/** 채팅 목록 불러오는 중 */
export function ChatRoomListSkeleton() {
  return (
    <div role="status" aria-label="채팅 목록을 불러오는 중">
      {Array.from({ length: 6 }, (_, i) => (
        <div key={i} className="flex items-center gap-3 px-4 py-[11px]">
          <div className="size-11 shrink-0 overflow-hidden rounded-full">
            <Skeleton className={`size-full ${PULSE}`} />
          </div>
          <div className="space-y-2">
            <Skeleton className={`h-3 w-22 ${PULSE}`} />
            <Skeleton className={`h-3 w-50 ${PULSE}`} />
          </div>
        </div>
      ))}
    </div>
  )
}
