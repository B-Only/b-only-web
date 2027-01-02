import type { Invitation } from '@/features/group/api/invitation'
import { GroupPhoto } from '@/features/group/components/GroupPhoto'
import { Skeleton } from '@/shared/ui'

/** 초대받은 모임 카드. 피그마 0-6-1 · 0-6-2 */
export function InvitationCard({ invitation }: { invitation: Invitation }) {
  const { name, imageUrl, memberCount, isMember } = invitation

  return (
    // 테두리 그라데이션은 바깥 배경으로 표현. 안쪽 모서리 9px = 바깥 12px - 테두리 3px
    <div className="rounded-button from-blue-light-active to-blue-normal bg-linear-to-r p-0.75">
      <div className="bg-bg flex items-center gap-3 rounded-[9px] p-3">
        <GroupPhoto name={name} imageUrl={imageUrl} size="sm" />
        <div className="min-w-0 flex-1">
          <p className="text-title-3 truncate">{name}</p>
          <p className="text-body-3 text-text-tertiary">멤버 {memberCount}명</p>
        </div>
        {isMember && (
          <span className="text-caption-2 bg-blue-light text-blue-normal shrink-0 rounded-full px-2.5 py-1 font-semibold">
            참여 중
          </span>
        )}
      </div>
    </div>
  )
}

/** 불러오는 중. 카드와 같은 모양 */
export const InvitationCardSkeleton = () => (
  <div className="rounded-button flex items-center gap-3 bg-gray-100 p-3.75">
    <div className="size-10 animate-pulse rounded-full bg-gray-200" />
    <div className="flex flex-col gap-2">
      <Skeleton className="h-3.5 w-32" />
      <Skeleton className="h-3 w-20" />
    </div>
  </div>
)
