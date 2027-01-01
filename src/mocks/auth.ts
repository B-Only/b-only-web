import { delay, http } from 'msw'
import type { KakaoLoginResult } from '@/features/auth/api/kakaoLogin'
import { apiUrl, ok } from './utils'

/** true: 신규 회원(가입), false: 기존 회원(지도) */
const IS_NEW_USER = true

export const authHandlers = [
  http.post(apiUrl('/auth/kakao'), async () => {
    await delay(800)
    const result: KakaoLoginResult = IS_NEW_USER
      ? { isNewUser: true, signupToken: 'mock-signup-token' }
      : { isNewUser: false, accessToken: 'mock-access', refreshToken: 'mock-refresh' }
    return ok(result)
  }),
]
