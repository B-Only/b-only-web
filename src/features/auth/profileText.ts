// 글자 규칙
export const NAME_MAX = 10
export const STATUS_MAX = 30

/** 글자 수. DB와 같은 기준 (조합 이모지는 2자 이상) */
export const countChars = (text: string) => Array.from(text).length

const segmenter = new Intl.Segmenter('ko', { granularity: 'grapheme' })

/** 최대 글자 수까지 자르기. 이모지 중간에서는 자르지 않음 */
const cut = (text: string, max: number) => {
  let result = ''
  for (const { segment } of segmenter.segment(text)) {
    if (countChars(result + segment) > max) break
    result += segment
  }
  return result
}

/** 천지인 키보드로 모음을 만드는 중에 나오는 점(아래아) */
const ARAEA = /[\u318D\u119E\u11A2]/g

/** 이름 입력 중: 한글 · 영문 · 숫자 · 띄어쓰기만. 아래아는 글자 수에서 제외 */
export const cleanName = (text: string) => {
  const allowed = text.replace(/[^가-힣ㄱ-ㅎㅏ-ㅣ\u318D\u119E\u11A2a-zA-Z0-9 ]/g, '').trimStart()
  return cut(allowed, NAME_MAX + (allowed.match(ARAEA)?.length ?? 0))
}

/** 이름 입력 끝: 남은 아래아와 맨 뒤 공백 제거 */
export const finishName = (text: string) => cut(cleanName(text).replace(ARAEA, ''), NAME_MAX).trim()

/** 줄바꿈 · 안 보이는 글자 · 맨 앞 공백 제거. \u200D는 이모지 조합용이라 유지 */
export const cleanText = (text: string, max: number) =>
  cut(text.replace(/(?!\u200D)\p{C}|[\u115F\u1160\u3164\uFFA0\u2800]/gu, '').trimStart(), max)

/** 상태 메시지 입력 중 */
export const cleanStatus = (text: string) => cleanText(text, STATUS_MAX)

/** 상태 메시지 입력 끝: 맨 뒤 공백 제거 */
export const finishStatus = (text: string) => cleanStatus(text).trimEnd()
