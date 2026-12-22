import type { MapFilter } from '../store'

export const KIND_LABEL = { wish: '위시', appointment: '약속', moment: '모먼트' } as const
export const PLACE_LABEL = { FOOD: '음식점', CAFE: '카페', CULTURE: '문화시설' } as const

/** 받침이 있으면 '이', 없으면 '가' */
const subjectParticle = (word: string) => {
  const code = word.charCodeAt(word.length - 1) - 0xac00
  return code >= 0 && code < 11172 && code % 28 > 0 ? '이' : '가'
}

/** '204' → '204 모임', '204호 모임' → '204호 모임' */
const groupLabel = (name: string) => (name.endsWith('모임') ? name : `${name} 모임`)

/** 필터에 맞는 저장 장소가 없을 때 : 204 모임에 저장한 문화시설이 없어요 (지도-02) */
export function emptyFilterMessage({ kind, place }: MapFilter, groupName?: string) {
  const target = [place && PLACE_LABEL[place], kind !== 'all' && KIND_LABEL[kind]]
    .filter(Boolean)
    .join(' ')
  const noun = target || '장소'
  const where = groupName ? `${groupLabel(groupName)}에 ` : ''
  return `${where}저장한 ${noun}${subjectParticle(noun)} 없어요`
}
