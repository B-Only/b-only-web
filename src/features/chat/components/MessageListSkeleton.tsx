import { cn } from '@/shared/lib/cn'
import { Skeleton } from '@/shared/ui'

const PULSE = '[animation-duration:0.6s]' // 채팅 목록 스켈레톤과 같은 속도

const ROWS = [
  { isMine: false, width: 'w-44' },
  { isMine: false, width: 'w-32' },
  { isMine: true, width: 'w-36' },
  { isMine: false, width: 'w-52' },
  { isMine: true, width: 'w-24' },
]

/** 채팅방 불러오는 중 */
export function MessageListSkeleton() {
  return (
    <div role="status" aria-label="메시지를 불러오는 중" className="space-y-4 px-4 py-6">
      {ROWS.map(({ isMine, width }, i) => (
        <div key={i} className={cn('flex gap-1.5', isMine && 'justify-end')}>
          {!isMine && (
            <div className="size-10 shrink-0 overflow-hidden rounded-full">
              <Skeleton className={`size-full ${PULSE}`} />
            </div>
          )}
          <Skeleton className={`h-8 ${width} ${PULSE}`} />
        </div>
      ))}
    </div>
  )
}
