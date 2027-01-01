// 글자 규칙
export const NAME_MAX = 10
export const STATUS_MAX = 30

/** 글자 수. 이모지도 1자로 계산 */
export const countChars = (text: string) => Array.from(text).length

const cut = (text: string, max: number) => Array.from(text).slice(0, max).join('')

/** 이름: 한글 · 영문 · 숫자 · 띄어쓰기만. 맨 앞 공백 제거 */
export const cleanName = (text: string) =>
  cut(text.replace(/[^가-힣ㄱ-ㅎㅏ-ㅣa-zA-Z0-9 ]/g, '').trimStart(), NAME_MAX)

/** 상태 메시지: 줄바꿈 · 안 보이는 글자 · 맨 앞 공백 제거. \u200D는 이모지 조합용이라 유지 */
export const cleanStatus = (text: string) =>
  cut(
    text.replace(/(?!\u200D)\p{C}|[\u115F\u1160\u3164\uFFA0\u2800]/gu, '').trimStart(),
    STATUS_MAX,
  )
