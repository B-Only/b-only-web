import { useMemo } from 'react'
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
import { newest } from '../lib/cards'
import { SEOUL_CITY_HALL, type MapBounds } from '../constants'
import { useLastViewStore } from '../store'
import type { PlaceEntry, PlaceGroup, PlaceRecord, PlaceSearchResult, WishRecord } from '../types'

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
 * 장소 검색 (지도-06). 보고 있던 지도에서 가까운 순
 * 저장 기록은 핀 목록(savedPlaces)의 최신 값을 써서, 위시에 담거나 빼면 검색 결과에도 바로 반영돼요
 */
export function useSearchPlaces(query: string) {
  const saved = useSavedPlaces()
  const search = useQuery({
    queryKey: queryKeys.searchPlaces(query),
    queryFn: () => {
      const { lat, lng } = useLastViewStore.getState().view?.center ?? SEOUL_CITY_HALL
      return api.get<PlaceSearchResult>('/places/search', { query, lat, lng })
    },
    enabled: query !== '',
    placeholderData: keepPreviousData, // 글자를 더 칠 때 목록이 깜빡이지 않게
  })

  const entries = useMemo(() => {
    if (!search.data) return undefined
    const found: PlaceEntry[] = [
      ...search.data.saved,
      ...search.data.others.map((place) => ({ place, records: [] })),
    ]
    const latest = saved.data && new Map(saved.data.map((e) => [e.place.placeId, e.records]))
    return found
      .map((e) => (latest ? { ...e, records: latest.get(e.place.placeId) ?? [] } : e))
      .filter((e) => e.records.length > 0 || !e.place.isClosed) // 저장 안 한 폐업 장소는 안 나와요
      .sort((a, b) => Number(b.records.length > 0) - Number(a.records.length > 0)) // 우리 모임 장소가 맨 위
  }, [search.data, saved.data])

  return { ...search, entries }
}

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

// ── 위시에 저장 (P-위시-01) ─────────────────────────────────────

/** 이 장소를 담을 모임들. 최근 대화 순 */
export const usePlaceGroups = (placeId: number) =>
  useQuery({
    queryKey: queryKeys.placeGroups(placeId),
    queryFn: () => api.get<PlaceGroup[]>(`/places/${placeId}/groups`),
    select: (groups) => [...groups].sort((a, b) => newest(a.lastMessageAt, b.lastMessageAt)),
    staleTime: 0,
  })

/** 위시에 담은 모임 전체를 보내면 서버가 담기 · 빼기를 맞춰요. 응답은 바뀐 기록이에요 */
const putWishes = (place: Place, groupIds: string[]) =>
  api.put<PlaceRecord[]>(`/places/${place.placeId}/wishes`, { groupIds })

/** 바뀐 기록을 핀 목록과 카드에 바로 반영해요 */
async function applyRecords(client: QueryClient, place: Place, records: PlaceRecord[]) {
  const { placeId } = place
  // 먼저 보낸 조회가 늦게 도착해서 옛 정보로 덮지 않게 해요
  await Promise.all([
    client.cancelQueries({ queryKey: queryKeys.savedPlaces() }),
    client.cancelQueries({ queryKey: queryKeys.place(placeId) }),
  ])
  client.setQueryData<PlaceEntry>(queryKeys.place(placeId), { place, records })
  client.setQueryData<PlaceEntry[]>(queryKeys.savedPlaces(), (list) => {
    if (!list) return list
    if (!records.length) return list.filter((e) => e.place.placeId !== placeId)
    return list.some((e) => e.place.placeId === placeId)
      ? list.map((e) => (e.place.placeId === placeId ? { place, records } : e))
      : [...list, { place, records }]
  })
  client.removeQueries({ queryKey: queryKeys.placeGroups(placeId) })
  // 다 빼면 저장 안 한 장소가 되니까 일반 핀도 새로 받아요
  if (!records.length) client.invalidateQueries({ queryKey: ['nearbyPlaces'] })
}

const onSaveWishError = (error: unknown) => {
  toast(failMessage('위시에 저장하지', error))
}

export function useSaveWishes() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (v: { place: Place; groupIds: string[] }) => putWishes(v.place, v.groupIds),
    onSuccess: (records, { place }) => applyRecords(client, place, records),
    onError: onSaveWishError,
  })
}

/** [되돌리기] : 뺀 모임 하나를 다시 담아요 */
export function useRestoreWish() {
  const client = useQueryClient()
  return useMutation({
    scope: { id: 'restoreWish' }, // 연달아 눌러도 하나씩 차례로 저장해서 서로 덮지 않아요
    mutationFn: ({ place, groupId }: { place: Place; groupId: string }) => {
      const records =
        client
          .getQueryData<PlaceEntry[]>(queryKeys.savedPlaces())
          ?.find((e) => e.place.placeId === place.placeId)?.records ?? []
      const wished = records.filter((r) => r.type === 'WISH').map((r) => r.group.groupId)
      return putWishes(place, [...wished, groupId])
    },
    onSuccess: (records, { place }) => applyRecords(client, place, records),
    onError: onSaveWishError,
  })
}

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
