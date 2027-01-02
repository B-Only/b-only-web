import { useQuery } from '@tanstack/react-query'
import { api } from '@/shared/api/client'
import { queryKeys } from '@/shared/api/queryKeys'
import type { ChatRoom } from '../types'

// TODO(API): 명세 나오면 주소 확인
const getChatRooms = () => api.get<ChatRoom[]>('/chat-rooms')

const byNewest = (a: ChatRoom, b: ChatRoom) =>
  Date.parse(b.lastMessageAt) - Date.parse(a.lastMessageAt)

/** 채팅방 목록. 새 메시지가 온 방이 맨 위 (P-채팅-01) */
export const useChatRoomsQuery = () =>
  useQuery({
    queryKey: queryKeys.chatRooms(),
    queryFn: getChatRooms,
    select: (rooms) => [...rooms].sort(byNewest),
    staleTime: 0, // 실시간 연결(STOMP) 전까지는 화면에 들어올 때마다 새로 확인해요
  })
