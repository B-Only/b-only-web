import { dayjs } from '@/shared/lib/date'
import type { RoomMessage } from '../types'

export interface MessageRow {
  message: RoomMessage
  showDate: boolean // 위에 날짜 알약
  isFirst: boolean // 묶음의 첫 메시지 : 사진 · 이름
  showTime: boolean // 묶음의 마지막 메시지에만 시각. 전송 실패 메시지는 시각이 없어서 세지 않아요
}

const isSameDay = (a: RoomMessage, b: RoomMessage) => dayjs(a.createdAt).isSame(b.createdAt, 'day')

/**
 * 바로 앞 메시지와 보낸 사람이 같으면 한 묶음 (P-채팅-09). 시간 차이는 보지 않아요.
 * TODO(질문): 같은 사람이 자정을 넘겨 이어 보낸 경우가 정책에 없어요. 지금은 날짜 알약에서 묶음을 나눠요 (PM)
 */
const isSameGroup = (a: RoomMessage | undefined, b: RoomMessage | undefined) =>
  !!a?.sender && !!b?.sender && a.sender.id === b.sender.id && isSameDay(a, b)

/** 오래된 것 → 새것 순서의 메시지에 묶음 · 날짜 정보를 붙여요 */
export const groupMessages = (messages: RoomMessage[]): MessageRow[] =>
  messages.map((message, i) => {
    const prev = messages[i - 1]
    const next = messages[i + 1]
    return {
      message,
      showDate: !prev || !isSameDay(prev, message),
      isFirst: !isSameGroup(prev, message),
      showTime: !message.sendState && (!isSameGroup(message, next) || !!next.sendState),
    }
  })
