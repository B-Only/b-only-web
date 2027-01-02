import { delay, http } from 'msw'
import type { KakaoLoginResult } from '@/features/auth/api/kakaoLogin'
import { mockTerms } from '@/mocks/terms'
import { apiUrl, fail, ok } from '@/mocks/utils'

/** true: 신규 회원(가입), false: 기존 회원(지도) */
const IS_NEW_USER = true

/** true: 가입 실패 확인용 */
const IS_SIGNUP_FAIL = false

export const authHandlers = [
  http.post(apiUrl('/auth/kakao'), async () => {
    await delay(800)
    const result: KakaoLoginResult = IS_NEW_USER
      ? { isNewUser: true, signupToken: 'mock-signup-token' }
      : { isNewUser: false, accessToken: 'mock-access', refreshToken: 'mock-refresh' }
    return ok(result)
  }),

  http.get(apiUrl('/terms'), async () => {
    await delay(500)
    return ok(mockTerms)
  }),

  http.post(apiUrl('/images'), async () => {
    await delay(500)
    return ok({ imageKey: 'profile/mock.jpg', imageUrl: '' })
  }),

  http.post(apiUrl('/auth/signup'), async () => {
    await delay(800)
    if (IS_SIGNUP_FAIL) return fail('MOCK500', '가입 실패', 500)
    return ok({ userId: 1, accessToken: 'mock-access', refreshToken: 'mock-refresh' })
  }),
]
