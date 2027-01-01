// 가입이 끝날 때까지 입력값을 기억
import { create } from 'zustand'

/** 가입 중 입력값. 새로고침하면 초기화 */
interface SignupState {
  agreedTermIds: number[]
  setAgreedTermIds: (ids: number[]) => void
}

export const useSignupStore = create<SignupState>((set) => ({
  agreedTermIds: [],
  setAgreedTermIds: (ids) => set({ agreedTermIds: ids }),
}))
