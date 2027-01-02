import { Link } from 'react-router'
import { formatPreview } from '../lib/preview'
import type { ChatRoom } from '../types'

/** 채팅 목록 한 줄 (2-1) */
export function ChatRoomItem({ room }: { room: ChatRoom }) {
  return (
    <li>
      <Link
        to={`/chats/${room.groupId}`}
        className="flex items-center gap-3 px-4 py-[11px] active:bg-gray-50" // 한 줄 66px (피그마 2-1)
      >
        <span className="size-11 shrink-0 overflow-hidden rounded-full bg-gray-300">
          {room.imageUrl && <img src={room.imageUrl} alt="" className="size-full object-cover" />}
        </span>
        <span className="min-w-0 flex-1">
          <span className="text-body-2 flex gap-1">
            <span className="truncate font-medium text-gray-900">{room.name}</span>
            <span className="shrink-0 text-gray-500">
              <span className="sr-only">멤버 </span>
              {room.memberCount}
            </span>
          </span>
          {/* 미리보기가 비어도 이름 위치가 흔들리지 않게 한 줄 높이를 지켜요 */}
          <span className="text-caption-1 block h-4 truncate text-gray-500">
            {formatPreview(room.lastMessage)}
          </span>
        </span>
        {room.unreadCount > 0 && (
          // 한 자리는 원, 두 자리부터 옆으로 길어져요. 숫자가 글꼴 특성상 살짝 위로 떠서 pt-px 로 내려요
          <span className="bg-danger text-caption-2 flex h-4 min-w-4 shrink-0 items-center justify-center rounded-full px-1 pt-px text-white">
            <span className="sr-only">안 읽은 메시지 </span>
            {room.unreadCount}
          </span>
        )}
      </Link>
    </li>
  )
}
