import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '@/shared/api/client'
import { queryKeys } from '@/shared/api/queryKeys'
import { ApiError } from '@/shared/api/types'
import { failMessage } from '@/shared/lib/text'
import type { Group } from '@/shared/types'
import { toast } from '@/shared/ui'
import { newest } from '../lib/cards'
import type { PlaceCard } from '../types'

/** 장소를 보낼 채팅방들. 최근 대화 순. 시트를 열 때마다 새로 확인해요 */
export const useChatGroups = () =>
  useQuery({
    queryKey: queryKeys.groups(),
    queryFn: () => api.get<Group[]>('/groups'),
    select: (groups) => [...groups].sort((a, b) => newest(a.lastMessageAt, b.lastMessageAt)),
    staleTime: 0,
  })

/** 채팅방에 장소 보내기 (지도-08). 사진은 보내지 않고 어떤 장소의 어떤 카드인지만 보내요 (P-공유-01) */
export function useSharePlace() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: ({ group, card }: { group: Group; card: PlaceCard }) =>
      api.post(`/groups/${group.groupId}/messages`, {
        type: 'PLACE_SHARE',
        payload: { placeId: card.place.placeId, cardType: card.type.toUpperCase() },
      }),
    onSuccess: (_, { group }) => {
      toast(`${group.name}에 보냈어요`)
      client.invalidateQueries({ queryKey: queryKeys.messages(group.groupId) })
      client.invalidateQueries({ queryKey: queryKeys.chatRooms() })
    },
    onError: (error) => {
      // 그 사이 삭제됐거나 내가 나간 모임
      const isGone = error instanceof ApiError && (error.status === 403 || error.status === 404)
      toast(isGone ? '삭제된 모임이라 보낼 수 없어요' : failMessage('채팅방에 보내지', error))
    },
    // 대화 순서나 없어진 모임 반영. 기다리지 않아야 시트가 바로 닫혀요
    onSettled: () => void client.invalidateQueries({ queryKey: queryKeys.groups() }),
  })
}
