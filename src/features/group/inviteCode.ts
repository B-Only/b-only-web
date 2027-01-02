// 초대 코드 규칙
export const CODE_LENGTH = 6

/** 입력 중: 영문 · 숫자만, 대문자로 */
export const cleanCode = (text: string) =>
  text
    .replace(/[^a-z0-9]/gi, '')
    .toUpperCase()
    .slice(0, CODE_LENGTH)

/** 붙여넣은 글에서 코드 찾기. 초대 링크나 코드 6자리만 인정 */
export const findCode = (text: string) => {
  const link = text.match(/(?:^|\s|\/\/)bonly\.app\/i\/([a-z0-9]{6})(?![a-z0-9])/i)
  const code = link?.[1] ?? text.trim().match(/^[a-z0-9]{6}$/i)?.[0]
  return code?.toUpperCase() ?? null
}
