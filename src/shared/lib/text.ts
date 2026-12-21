import { ApiError, NETWORK_ERROR } from '@/shared/api/types'

/**
 * 화면 글자를 만드는 함수들이에요.
 * 기준: 노션 기획안 > B-Only UX 라이팅 가이드 (MVP) v0.5 "1. 말투 · 3. 숫자 · 4. 장소 · 8. 토스트"
 */

/** 나간 · 탈퇴한 멤버 이름 (공통-03) */
export const UNKNOWN_MEMBER = '(알 수 없음)'

/** 사람 이름 뒤에는 항상 '님' : 하린님 · (알 수 없음)님 */
export const withNim = (name: string | null | undefined) => `${name || UNKNOWN_MEMBER}님`

/** 좋아요 (카드 · 바텀시트) : 4명 중 3명이 좋아해요 / 전원이면 모두 좋아해요 */
export const formatLikes = (likeCount: number, memberCount: number) =>
  likeCount >= memberCount && memberCount > 0
    ? '모두 좋아해요'
    : `${memberCount}명 중 ${likeCount}명이 좋아해요`

/** 알림의 좋아요 : 민지님 외 2명이 좋아해요 / 민지님이 좋아해요 */
export const formatLikeNotification = (firstName: string, others: number) =>
  others > 0
    ? `${withNim(firstName)} 외 ${others}명이 좋아해요`
    : `${withNim(firstName)}이 좋아해요`

/** 응답 : 2/4명 응답 */
export const formatResponded = (responded: number, total: number) => `${responded}/${total}명 응답`

/** 채팅 상단 약속 카드 응답 : 4명 중 1명 응답했어요 */
export const formatRespondedSentence = (responded: number, total: number) =>
  `${total}명 중 ${responded}명 응답했어요`

/** 모먼트 모으는 중 : 모으는 중 2/7명 */
export const formatCollecting = (uploaded: number, total: number) =>
  `모으는 중 ${uploaded}/${total}명`

/**
 * 주소 : 구 + 도로명 + 번지 (층 · 호수 없음)
 *   서울특별시 성동구 연무장길 41 2층 → 성동구 연무장길 41
 *   경기도 성남시 분당구 판교역로 235 → 분당구 판교역로 235
 *   경기도 화성시 동탄대로 100 → 화성시 동탄대로 100 (구가 없으면 시 · 군부터)
 */
export const formatShortAddress = (roadAddress: string) => {
  const tokens = roadAddress.trim().split(/\s+/)
  const roadIndex = tokens.findIndex((t) => /(로|길)$/.test(t) || /(로|길)\d/.test(t))
  if (roadIndex < 1) return roadAddress
  const head = tokens.slice(0, roadIndex)
  let areaIndex = head.findLastIndex((t) => /(구|군)$/.test(t))
  if (areaIndex < 0)
    areaIndex = head.findLastIndex((t) => /시$/.test(t) && !/(특별|광역|자치)/.test(t))
  if (areaIndex < 0) areaIndex = head.length - 1
  const area = head[areaIndex]
  const road = tokens[roadIndex]
  const number =
    tokens[roadIndex + 1] && /^\d/.test(tokens[roadIndex + 1]) ? tokens[roadIndex + 1] : ''
  return [area, road, number].filter(Boolean).join(' ')
}

/**
 * 실패 토스트 : 무엇을 ~하지 못했어요. 잠시 후 다시 시도해 주세요
 * 인터넷이 끊겼으면 뒤를 '인터넷 연결을 확인해 주세요'로 바꿔요
 *   toast(failMessage('위시에 저장하지', error))
 *   → 위시에 저장하지 못했어요. 잠시 후 다시 시도해 주세요
 */
export const failMessage = (action: string, error?: unknown) => {
  const tail =
    error instanceof ApiError && error.code === NETWORK_ERROR
      ? '인터넷 연결을 확인해 주세요'
      : '잠시 후 다시 시도해 주세요'
  return `${action} 못했어요. ${tail}`
}
