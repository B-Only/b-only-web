import { create } from 'zustand'

/**
 * 지금 보고 있는 모임 (C 담당). 모임 목록은 서버 데이터라 queryKeys.groups 로 받아요.
 * 여기에는 "어떤 모임을 골랐는지" id 만 둬요.
 */
interface GroupState {
  currentGroupId: string | null
  setCurrentGroupId: (groupId: string | null) => void
}

export const useGroupStore = create<GroupState>((set) => ({
  currentGroupId: null,
  setCurrentGroupId: (currentGroupId) => set({ currentGroupId }),
}))
