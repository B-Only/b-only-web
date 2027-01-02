import { delay, http } from 'msw'
import type { KakaoLoginResult } from '@/features/auth/api/kakaoLogin'
import type { User } from '@/shared/types'
import { mockTerms } from '@/mocks/terms'
import { apiUrl, fail, ok } from '@/mocks/utils'

/** true: 신규 회원(가입), false: 기존 회원(지도) */
const IS_NEW_USER = true

/** true: 가입 실패 확인용 */
const IS_SIGNUP_FAIL = false

/** 가입할 때 쓴 이름. 새로고침해도 유지 */
const NAME_KEY = 'bonly.mockName'

const getMe = (): User => ({
  id: 'u1',
  name: sessionStorage.getItem(NAME_KEY) ?? '민지',
  profileImageUrl: null,
})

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

  http.get(apiUrl('/users/me'), async () => {
    await delay(300)
    return ok(getMe())
  }),

  http.post(apiUrl('/auth/signup'), async ({ request }) => {
    const { name } = (await request.json()) as { name: string }
    await delay(800)
    if (IS_SIGNUP_FAIL) return fail('MOCK500', '가입 실패', 500)
    sessionStorage.setItem(NAME_KEY, name)
    return ok({ userId: 1, accessToken: 'mock-access', refreshToken: 'mock-refresh' })
  }),
]
