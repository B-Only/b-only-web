import { create } from 'zustand'
import type { OutgoingContent, RoomMessage } from './types'

/** 보내지 못한 메시지. 서버에 없는 값이라 TanStack Query 가 아니라 여기에 둬요 */
export interface FailedMessage {
  id: string
  groupId: string
  content: OutgoingContent
  previewUrls: string[] // 사진이면 기기 안의 사진을 보여줄 임시 주소
  createdAt: string
  isRetrying: boolean
}

interface FailedMessageState {
  items: FailedMessage[]
  add: (groupId: string, content: OutgoingContent) => void
  remove: (id: string) => void
  setRetrying: (id: string, isRetrying: boolean) => void
}

let nextId = 1

/**
 * 채팅방을 나갔다 와도 실패한 메시지가 남아 있게 해요 (P-채팅-06).
 * 새로고침하면 사라져요
 */
export const useFailedMessageStore = create<FailedMessageState>((set, get) => ({
  items: [],
  add: (groupId, content) => {
    const item: FailedMessage = {
      id: `failed-${nextId++}`,
      groupId,
      content,
      previewUrls:
        content.type === 'IMAGE' ? content.files.map((file) => URL.createObjectURL(file)) : [],
      createdAt: new Date().toISOString(),
      isRetrying: false,
    }
    set((s) => ({ items: [...s.items, item] }))
  },
  remove: (id) => {
    // 임시 주소는 직접 지워야 메모리에서 빠져요
    get()
      .items.find((m) => m.id === id)
      ?.previewUrls.forEach((url) => URL.revokeObjectURL(url))
    set((s) => ({ items: s.items.filter((m) => m.id !== id) }))
  },
  setRetrying: (id, isRetrying) =>
    set((s) => ({ items: s.items.map((m) => (m.id === id ? { ...m, isRetrying } : m)) })),
}))

/** 보내지 못한 메시지를 말풍선으로 그릴 수 있는 모양으로 바꿔요 */
export function toRoomMessage(failed: FailedMessage, myId: string): RoomMessage {
  const base = {
    id: failed.id,
    groupId: failed.groupId,
    sender: { id: myId, name: '', profileImageUrl: null },
    createdAt: failed.createdAt,
    sendState: failed.isRetrying ? ('retrying' as const) : ('failed' as const),
  }
  return failed.content.type === 'TEXT'
    ? { ...base, type: 'TEXT', payload: { text: failed.content.text } }
    : { ...base, type: 'IMAGE', payload: { imageUrls: failed.previewUrls } }
}
