import { useCallback } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router'
import { api } from '@/shared/api/client'
import { queryKeys } from '@/shared/api/queryKeys'
import { failMessage } from '@/shared/lib/text'
import type { ChatMessage, PlaceCardType } from '@/shared/types'
import { toast } from '@/shared/ui'
import { cardsOf, visibleCards } from '../lib/cards'
import { NO_FILTER, useMapFilterStore } from '../store'
import type { MapPageState, PlaceEntry } from '../types'

/**
 * 지도 홈으로 가서 장소 카드 1장을 열어요 (P-지도-06). 필터에 가려지는 카드면 필터를 풀어요.
 * cardType 을 넣으면 그 종류의 카드를, 그 카드가 이제 없으면 남은 카드를 보여줘요.
 */
export function useOpenPlace() {
  const navigate = useNavigate()
  return useCallback(
    (entry: PlaceEntry, filterMessage: string, cardType?: PlaceCardType) => {
      const filter = useMapFilterStore.getState()
      const hasType = cardsOf(entry).some((card) => card.type === cardType)
      const visible = visibleCards(entry, filter)
      if (!(hasType ? visible.some((card) => card.type === cardType) : visible.length)) {
        useMapFilterStore.setState(NO_FILTER)
        toast(filterMessage)
      }
      navigate('/map', { state: { openPlace: entry, cardType } satisfies MapPageState })
    },
    [navigate],
  )
}

type PlacePayload = Extract<ChatMessage, { type: 'PLACE_SHARE' }>['payload']

/**
 * 채팅방의 장소 공유 카드를 눌렀을 때 (지도-08, 1-7-7-1)
 *   const openSharedPlace = useOpenSharedPlace()
 *   <button onClick={() => openSharedPlace(message.groupId, message.payload)}>
 */
export function useOpenSharedPlace() {
  const client = useQueryClient()
  const openPlace = useOpenPlace()
  return useCallback(
    async (groupId: number, { place, cardType }: PlacePayload) => {
      try {
        const { placeId } = place
        const entry = await client.fetchQuery({
          queryKey: queryKeys.place(placeId),
          queryFn: () => api.get<PlaceEntry>(`/places/${placeId}`),
          staleTime: 0,
        })
        // 이 채팅방 모임이 저장하지 않은 폐업 장소는 지도로 가지 않아요 (2-5)
        if (
          entry.place.status === 'CLOSED' &&
          !entry.records.some((r) => r.group.groupId === groupId)
        ) {
          toast('폐업한 장소예요')
          return
        }
        const type = cardType.toLowerCase() as PlaceCardType
        openPlace(entry, '필터를 풀고 공유된 장소를 보여드려요', type)
      } catch (error) {
        toast(failMessage('장소를 불러오지', error)) // TODO: UX 라이팅 가이드에 없는 문구 → PM 확인
      }
    },
    [client, openPlace],
  )
}
