import {
  keepPreviousData,
  useMutation,
  useQueries,
  useQuery,
  useQueryClient,
  type QueryClient,
} from '@tanstack/react-query'
import { api } from '@/shared/api/client'
import { queryKeys } from '@/shared/api/queryKeys'
import { failMessage } from '@/shared/lib/text'
import type { Group, Place } from '@/shared/types'
import { toast } from '@/shared/ui'
import type { MapBounds } from '../constants'
import type { PlaceEntry, WishRecord } from '../types'

export const useGroups = () =>
  useQuery({ queryKey: queryKeys.groups(), queryFn: () => api.get<Group[]>('/groups') })

/** 내 모든 모임이 저장한 장소 (핀 + 바텀시트) */
export const useSavedPlaces = () =>
  useQuery({
    queryKey: queryKeys.savedPlaces(),
    queryFn: () => api.get<PlaceEntry[]>('/places/saved'),
  })

/** 화면 안 일반 장소. 많이 확대했을 때만 켜요. 실패해도 조용히 넘어가요 (P-예외-09) */
export const useNearbyPlaces = (bounds: MapBounds | null, enabled: boolean) =>
  useQuery({
    queryKey: queryKeys.nearbyPlaces(bounds ?? {}),
    queryFn: () => api.get<Place[]>('/places', bounds ?? {}),
    enabled: enabled && bounds !== null,
    placeholderData: keepPreviousData, // 지도를 움직일 때 핀이 깜빡이지 않게
  })

/**
 * 카드에 보여줄 장소들. 이미 받은 정보로 바로 열고, 열 때마다 새로 불러와요 (P-지도-07).
 * known 은 핀을 그릴 때 받아 둔 정보예요.
 */
export const usePlaceEntries = (known: PlaceEntry[]) =>
  useQueries({
    queries: known.map((entry) => ({
      queryKey: queryKeys.place(entry.place.placeId),
      queryFn: () => api.get<PlaceEntry>(`/places/${entry.place.placeId}`),
      placeholderData: entry,
      staleTime: 0,
    })),
    combine: (results) => results.map((result, i) => result.data ?? known[i]),
  })

// ── 좋아요 (P-카드-01) ─────────────────────────────────────────

/** 핀 목록과 카드 두 곳에 있는 같은 위시를 함께 바꿔요 */
function patchWish(client: QueryClient, wishId: number, patch: (wish: WishRecord) => WishRecord) {
  const patchEntry = (entry: PlaceEntry): PlaceEntry => ({
    ...entry,
    records: entry.records.map((r) => (r.type === 'WISH' && r.wishId === wishId ? patch(r) : r)),
  })
  client.setQueryData<PlaceEntry[]>(queryKeys.savedPlaces(), (list) => list?.map(patchEntry))
  client.setQueriesData<PlaceEntry>({ queryKey: ['place'] }, (entry) => entry && patchEntry(entry))
}

/** 누르면 바로 반영하고, 실패하면 되돌리고 토스트를 띄워요 */
export function useToggleLike() {
  const client = useQueryClient()

  return useMutation({
    mutationFn: (wish: WishRecord) => {
      const url = `/wishes/${wish.wishId}/likes`
      type Result = Pick<WishRecord, 'likeCount' | 'isLikedByMe'>
      return wish.isLikedByMe ? api.delete<Result>(url) : api.post<Result>(url)
    },
    onMutate: async (wish) => {
      await Promise.all([
        client.cancelQueries({ queryKey: queryKeys.savedPlaces() }),
        client.cancelQueries({ queryKey: ['place'] }),
      ])
      const isLikedByMe = !wish.isLikedByMe
      patchWish(client, wish.wishId, (w) => ({
        ...w,
        isLikedByMe,
        likeCount: wish.likeCount + (isLikedByMe ? 1 : -1),
      }))
    },
    onSuccess: ({ likeCount, isLikedByMe }, wish) =>
      patchWish(client, wish.wishId, (w) => ({ ...w, likeCount, isLikedByMe })),
    onError: (error, wish) => {
      const { likeCount, isLikedByMe } = wish
      patchWish(client, wish.wishId, (w) => ({ ...w, likeCount, isLikedByMe }))
      toast(failMessage(isLikedByMe ? '좋아요를 취소하지' : '좋아요를 누르지', error))
    },
  })
}
