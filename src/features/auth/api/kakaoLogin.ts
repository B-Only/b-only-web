import { api } from '@/shared/api/client'

/** 카카오 로그인 응답. 기존 회원은 로그인 토큰, 신규 회원은 가입용 임시 토큰 */
export type KakaoLoginResult =
  | { isNewUser: false; accessToken: string; refreshToken: string }
  | { isNewUser: true; signupToken: string }

/** 카카오 리다이렉트 주소. 카카오 디벨로퍼스에 등록한 값과 일치 필수 */
const getRedirectUri = () => `${window.location.origin}/oauth/kakao`

const STATE_KEY = 'bonly.kakaoState'

/** 카카오 로그인 페이지로 이동 */
export function goToKakaoLogin() {
  // state: 위조된 로그인 요청 방지용 값
  const state = crypto.randomUUID()
  sessionStorage.setItem(STATE_KEY, state)

  const params = new URLSearchParams({
    response_type: 'code',
    client_id: import.meta.env.VITE_KAKAO_REST_KEY ?? '',
    redirect_uri: getRedirectUri(),
    state,
  })
  window.location.assign(`https://kauth.kakao.com/oauth/authorize?${params}`)
}

/** 돌아온 state 가 보낸 값과 같은지 확인. 1회용 */
export function checkKakaoState(state: string | null) {
  const saved = sessionStorage.getItem(STATE_KEY)
  sessionStorage.removeItem(STATE_KEY)
  return saved !== null && saved === state
}

/** 카카오 코드로 로그인 요청 */
export const postKakaoLogin = (code: string) =>
  api.post<KakaoLoginResult>('/auth/kakao', { code, redirectUri: getRedirectUri() })
