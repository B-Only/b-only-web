import { create } from 'zustand'
import type { PlaceCategory } from '@/shared/types'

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

const initial: MapFilter = { kind: 'all', place: null, groupId: null }

export const useMapFilterStore = create<MapFilterState>((set) => ({
  ...initial,
  setKind: (kind) => set({ kind }),
  setPlace: (place) => set({ place }),
  setGroupId: (groupId) => set({ groupId }),
  reset: () => set(initial),
}))
