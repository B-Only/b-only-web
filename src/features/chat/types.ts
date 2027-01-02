import type { ChatMessage } from '@/shared/types'

// TODO(API): 명세 나오면 확인. 백엔드 명세 없이 정한 모양이에요.

/** 채팅방의 마지막 메시지. 목록에서는 미리보기 한 줄에 필요한 값만 받아요 */
export type LastMessage =
  | { type: 'TEXT'; text: string }
  | { type: 'IMAGE'; imageCount: number }
  | { type: 'PLACE'; placeName: string }
  | { type: 'MOMENT' }
  // systemType 이 있어야 미리보기를 비우는 입장 메시지를 구분할 수 있어요
  | { type: 'SYSTEM'; systemType: 'JOIN' | 'OTHER'; text: string }

/** 채팅 목록 한 줄 (채팅-01) */
export interface ChatRoom {
  groupId: string // 모임 = 채팅방
  name: string
  imageUrl: string | null
  memberCount: number
  unreadCount: number
  lastMessage: LastMessage | null
  lastMessageAt: string // ISO. 새 메시지가 온 방이 맨 위
}

/**
 * 채팅방에서 그리는 메시지. 공통 ChatMessage 에 나간 멤버 표시만 더했어요 (2-2-6).
 * 나간 사람도 id 는 있어야 나간 사람 둘이 이어서 보낸 메시지를 따로 묶을 수 있어요
 */
export type RoomMessage = ChatMessage & {
  sender: { hasLeft?: boolean } | null
  sendState?: 'failed' | 'retrying' // 보내지 못한 내 메시지. 서버에는 없고 화면에서만 써요
}

/** 내가 보낼 내용 */
export type OutgoingContent = { type: 'TEXT'; text: string } | { type: 'IMAGE'; files: File[] }

/** 메시지 한 번에 받는 묶음. 오래된 것 → 새것 순서 */
export interface MessagePage {
  messages: RoomMessage[]
  nextCursor: string | null // 더 오래된 메시지가 없으면 null
}
