import { create } from 'zustand'
import { tokenStorage } from '@/shared/lib/token'

const REFRESH_TOKEN_KEY = 'bonly.refreshToken'
const SIGNUP_TOKEN_KEY = 'bonly.signupToken'

/** 가입용 임시 토큰. 탭을 닫으면 삭제 */
export const signupTokenStorage = {
  get: () => sessionStorage.getItem(SIGNUP_TOKEN_KEY),
  set: (token: string) => sessionStorage.setItem(SIGNUP_TOKEN_KEY, token),
  clear: () => sessionStorage.removeItem(SIGNUP_TOKEN_KEY),
}

/**
 * 로그인 상태 (C 담당). 내 정보 자체는 서버 데이터라 TanStack Query(queryKeys.me)로 받아요.
 * 여기에는 "로그인했는지"만 둬요.
 */
interface AuthState {
  isLoggedIn: boolean
  login: (accessToken: string, refreshToken: string) => void
  logout: () => void
}

export const useAuthStore = create<AuthState>((set) => ({
  isLoggedIn: Boolean(tokenStorage.get()),
  login: (accessToken, refreshToken) => {
    tokenStorage.set(accessToken)
    localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken)
    set({ isLoggedIn: true })
  },
  logout: () => {
    tokenStorage.clear()
    localStorage.removeItem(REFRESH_TOKEN_KEY)
    set({ isLoggedIn: false })
  },
}))
