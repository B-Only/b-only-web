import { create } from 'zustand'
import { tokenStorage } from '@/shared/lib/token'

/**
 * 로그인 상태 (C 담당). 내 정보 자체는 서버 데이터라 TanStack Query(queryKeys.me)로 받아요.
 * 여기에는 "로그인했는지"만 둬요.
 */
interface AuthState {
  isLoggedIn: boolean
  login: (accessToken: string) => void
  logout: () => void
}

export const useAuthStore = create<AuthState>((set) => ({
  isLoggedIn: Boolean(tokenStorage.get()),
  login: (accessToken) => {
    tokenStorage.set(accessToken)
    set({ isLoggedIn: true })
  },
  logout: () => {
    tokenStorage.clear()
    set({ isLoggedIn: false })
  },
}))
