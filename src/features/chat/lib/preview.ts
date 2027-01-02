import type { LastMessage } from '../types'

/** 채팅 목록의 미리보기 한 줄 (채팅-01, P-채팅-01). 길면 화면에서 … 로 잘라요 */
export const formatPreview = (message: LastMessage | null): string => {
  if (!message) return ''
  switch (message.type) {
    case 'TEXT':
      return message.text
    case 'IMAGE':
      return `사진 ${message.imageCount}장`
    case 'PLACE':
      return `장소 · ${message.placeName}`
    case 'MOMENT':
      return '' // TODO(질문): 모먼트 공유 미리보기 문구가 정해지지 않았어요 (PM)
    case 'SYSTEM':
      // TODO(질문): 새로 들어온 사람만 비우는지, 기존 멤버도 비우는지 (PM). 지금은 모두 비워요
      return message.systemType === 'JOIN' ? '' : message.text
  }
}
