import { create } from 'zustand'

/** 지도 필터 3종 (A 담당, 지도-02). 세 필터를 각각 1개씩 같이 켤 수 있어요. */
export type KindFilter = 'all' | 'wish' | 'appointment' | 'moment'
export type PlaceFilter = 'FD6' | 'CE7' | 'CT1' | null // 음식점 · 카페 · 문화시설

interface MapFilterState {
  kind: KindFilter
  place: PlaceFilter
  groupId: string | null // null = 전체 모임
  setKind: (kind: KindFilter) => void
  setPlace: (place: PlaceFilter) => void
  setGroupId: (groupId: string | null) => void
  reset: () => void
}

const initial = { kind: 'all' as KindFilter, place: null as PlaceFilter, groupId: null }

export const useMapFilterStore = create<MapFilterState>((set) => ({
  ...initial,
  setKind: (kind) => set({ kind }),
  setPlace: (place) => set({ place }),
  setGroupId: (groupId) => set({ groupId }),
  reset: () => set(initial),
}))
