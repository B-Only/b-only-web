// 가입이 끝날 때까지 입력값을 기억
import { create } from 'zustand'

/** 가입 중 입력값. 새로고침하면 초기화 */
interface SignupState {
  agreedTermIds: number[]
  name: string
  statusMessage: string
  setAgreedTermIds: (ids: number[]) => void
  setName: (name: string) => void
  setStatusMessage: (statusMessage: string) => void
}

export const useSignupStore = create<SignupState>((set) => ({
  agreedTermIds: [],
  name: '',
  statusMessage: '',
  setAgreedTermIds: (ids) => set({ agreedTermIds: ids }),
  setName: (name) => set({ name }),
  setStatusMessage: (statusMessage) => set({ statusMessage }),
}))
