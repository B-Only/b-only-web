import { cn } from '@/shared/lib/cn'
import { useDelayedFlag } from '@/shared/lib/useDelayedFlag'
import { EmptyState, ErrorState } from '@/shared/ui'
import { useChatRoomsQuery } from '../api/chatRooms'
import { ChatRoomItem } from './ChatRoomItem'
import { ChatRoomListSkeleton } from './ChatRoomListSkeleton'

const CENTER = 'flex flex-1 flex-col justify-center' // 안내는 헤더 아래 남은 공간의 가운데

/** 채팅 목록 (채팅-01). 불러오는 중 · 실패 · 모임 없음까지 여기서 나눠요 */
export function ChatRoomList() {
  const { data: rooms, isError, isFetching, isFetchedAfterMount, refetch } = useChatRoomsQuery()

  // [다시 시도]를 누르면 다시 스켈레톤으로 (피그마 2-1 · 채팅 목록 불러오기 실패)
  const isLoading = !rooms && !(isError && !isFetching)
  const showSkeleton = useDelayedFlag(isLoading)

  if (isLoading) return showSkeleton ? <ChatRoomListSkeleton /> : null
  if (!rooms) {
    return (
      <div className={CENTER}>
        <ErrorState onRetry={() => void refetch()} />
      </div>
    )
  }

  if (rooms.length === 0) {
    // TODO(질문): 문구가 피그마 · UX 라이팅 가이드 · 모임-05에서 서로 달라요. 지금은 피그마대로 (PM)
    return (
      <div className={CENTER}>
        <EmptyState
          title="아직 모임이 없어요"
          description="모임을 만들거나 초대 코드로 들어와 보세요"
        />
      </div>
    )
  }

  return (
    <ul
      className={cn(
        // 다 불러오면 0.3초 페이드. 받아 둔 목록을 다시 보여줄 때는 바로 보여요
        isFetchedAfterMount && 'transition-opacity duration-300 starting:opacity-0',
      )}
    >
      {rooms.map((room) => (
        <ChatRoomItem key={room.groupId} room={room} />
      ))}
    </ul>
  )
}
