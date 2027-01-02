import { delay, http } from 'msw'
import type { KakaoLoginResult } from '@/features/auth/api/kakaoLogin'
import type { Term } from '@/features/auth/api/terms'
import { apiUrl, fail, ok } from './utils'

/** true: 신규 회원(가입), false: 기존 회원(지도) */
const IS_NEW_USER = true

/** true: 가입 실패 확인용 */
const IS_SIGNUP_FAIL = false

/** 임시 약관. 실제 내용은 백엔드에서 받음 */
const SAMPLE_CONTENT = `제1조 (목적)
화면 확인용 임시 내용입니다.

제2조 (정의)
1. 실제 약관이 정해지면 바뀝니다.
2. 길어지면 스크롤됩니다.`

const TERM_COMMON = { version: '1.0', effectiveAt: '2027-01-01T00:00:00Z' }

const terms: Term[] = [
  {
    ...TERM_COMMON,
    termId: 1,
    type: 'AGE_14',
    title: '만 14세 이상이에요',
    content: null,
    required: true,
  },
  {
    ...TERM_COMMON,
    termId: 2,
    type: 'SERVICE',
    title: '서비스 이용약관',
    content: SAMPLE_CONTENT,
    required: true,
  },
  {
    ...TERM_COMMON,
    termId: 3,
    type: 'PRIVACY',
    title: '개인정보 수집 · 이용 동의',
    content: SAMPLE_CONTENT,
    required: true,
  },
  {
    ...TERM_COMMON,
    termId: 4,
    type: 'MARKETING',
    title: '이벤트 · 혜택 알림 받기',
    content: SAMPLE_CONTENT,
    required: false,
  },
]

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
    return ok(terms)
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
