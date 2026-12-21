// 액세스 토큰 저장소.
// 토큰을 쿠키로 받을지 헤더로 보낼지 백엔드와 확정하면 이 파일만 바꾸면 돼요.

const KEY = 'bonly.accessToken'

export const tokenStorage = {
  get: () => localStorage.getItem(KEY),
  set: (token: string) => localStorage.setItem(KEY, token),
  clear: () => localStorage.removeItem(KEY),
}
