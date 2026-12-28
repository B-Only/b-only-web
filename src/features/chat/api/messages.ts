import { useInfiniteQuery, useQuery } from '@tanstack/react-query'
import { api } from '@/shared/api/client'
import { queryKeys } from '@/shared/api/queryKeys'
import type { Group, User } from '@/shared/types'
import type { MessagePage } from '../types'

// TODO(API): 명세 나오면 주소 · 다음 페이지 방식(cursor) 확인
const getMessages = (groupId: string, cursor: string | null) =>
  api.get<MessagePage>(`/groups/${groupId}/messages`, cursor ? { cursor } : undefined)
const getGroup = (groupId: string) => api.get<Group>(`/groups/${groupId}`)
const getMe = () => api.get<User>('/me')

/**
 * 채팅방 메시지. 최근 것부터 받고, 위로 올리면 fetchNextPage 로 더 오래된 것을 받아요.
 * pages[0] 이 가장 최근 묶음이라 화면에 그릴 때는 뒤집어요
 */
export const useMessagesQuery = (groupId: string) =>
  useInfiniteQuery({
    queryKey: queryKeys.messages(groupId),
    queryFn: ({ pageParam }) => getMessages(groupId, pageParam),
    initialPageParam: null as string | null,
    getNextPageParam: (lastPage) => lastPage.nextCursor,
    select: ({ pages }) => [...pages].reverse().flatMap((page) => page.messages),
    staleTime: 0, // 실시간 연결(STOMP) 전까지는 화면에 들어올 때마다 새로 확인해요
  })

/** 상단 바의 모임 이름 · 사진 · 인원 */
export const useGroupQuery = (groupId: string) =>
  useQuery({ queryKey: queryKeys.group(groupId), queryFn: () => getGroup(groupId) })

/** 내 메시지를 구분할 내 id. TODO(C): 내 정보 훅이 생기면 그걸로 바꿔요 */
export const useMyIdQuery = () =>
  useQuery({ queryKey: queryKeys.me(), queryFn: getMe, select: (user) => user.id })
