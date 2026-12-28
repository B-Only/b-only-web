import { cn } from '@/shared/lib/cn'
import type { Place } from '@/shared/types'
import { toast } from '@/shared/ui'

/** 채팅의 장소 카드 (2-5) */
export function PlaceBubble({ place, isMine }: { place: Place; isMine: boolean }) {
  return (
    <button
      type="button"
      // TODO(A): 지도 PR(#2)이 머지되면 useOpenSharedPlace 로 바꿔요. 폐업한 장소 토스트도 그 안에 있어요
      onClick={() => toast('아직 준비 중인 기능이에요')}
      className={cn(
        'border-line bg-bg flex w-60 items-center gap-3 rounded-2xl border p-3 text-left active:bg-gray-50',
        isMine ? 'rounded-tr-none' : 'rounded-tl-none',
      )}
    >
      {/* TODO(API): Place 에 사진 주소가 없어서 회색 칸으로 둬요 */}
      <span className="size-14 shrink-0 rounded-lg bg-gray-200" />
      <span className="min-w-0 flex-1">
        <span className="text-caption-2 block text-gray-500">장소</span>
        <span className="text-body-3 block truncate font-semibold text-gray-900">{place.name}</span>
        <span className="text-caption-2 block truncate text-gray-500">
          {place.categoryName} · {place.dong}
        </span>
      </span>
    </button>
  )
}
