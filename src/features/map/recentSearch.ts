import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Place } from '@/shared/types'

/**
 * 최근 검색 (지도-06, P-목록-02). 이 기기에만 저장하고 서버로 보내지 않아요.
 *   word  : 검색어를 치고 엔터 → 누르면 그 검색어로 다시 검색
 *   place : 목록에서 장소를 누름 → 누르면 바로 그 장소 카드
 */
export type RecentSearch = { type: 'word'; word: string } | { type: 'place'; place: Place }

export const recentKey = (item: RecentSearch) =>
  item.type === 'word' ? `word-${item.word}` : `place-${item.place.placeId}`

const MAX = 10

interface RecentSearchState {
  items: RecentSearch[] // 최신순
  add: (item: RecentSearch) => void
  remove: (item: RecentSearch) => void
  clear: () => void
}

export const useRecentSearchStore = create<RecentSearchState>()(
  persist(
    (set) => {
      const without = (items: RecentSearch[], item: RecentSearch) =>
        items.filter((i) => recentKey(i) !== recentKey(item))
      return {
        items: [],
        // 이미 있는 기록이면 맨 위로 올려요
        add: (item) => set((s) => ({ items: [item, ...without(s.items, item)].slice(0, MAX) })),
        remove: (item) => set((s) => ({ items: without(s.items, item) })),
        clear: () => set({ items: [] }),
      }
    },
    { name: 'recent-search' },
  ),
)
