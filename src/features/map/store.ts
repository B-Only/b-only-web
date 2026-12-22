import { create } from 'zustand'
import type { PlaceCategory } from '@/shared/types'
import type { LatLng } from './constants'

/** 지도 필터 3종 (A 담당, 지도-02). 세 필터를 각각 1개씩 같이 켤 수 있어요. */
export type KindFilter = 'all' | 'wish' | 'appointment' | 'moment'
export type PlaceFilter = Extract<PlaceCategory, 'FOOD' | 'CAFE' | 'CULTURE'> | null // 음식점 · 카페 · 문화시설

export interface MapFilter {
  kind: KindFilter
  place: PlaceFilter
  groupId: string | null // null = 전체 모임
}

interface MapFilterState extends MapFilter {
  setKind: (kind: KindFilter) => void
  setPlace: (place: PlaceFilter) => void
  setGroupId: (groupId: string | null) => void
  reset: () => void
}

/** 필터를 하나도 안 켠 상태 */
export const NO_FILTER: MapFilter = { kind: 'all', place: null, groupId: null }

export const useMapFilterStore = create<MapFilterState>((set) => ({
  ...NO_FILTER,
  setKind: (kind) => set({ kind }),
  setPlace: (place) => set({ place }),
  setGroupId: (groupId) => set({ groupId }),
  reset: () => set(NO_FILTER),
}))

/** 마지막으로 본 지도 자리. 검색이나 다른 탭에 다녀와도 보던 곳이 그대로 나와요 */
export const useLastViewStore = create<{ view: { center: LatLng; zoom: number } | null }>(() => ({
  view: null,
}))
