import { create } from 'zustand'

/**
 * 토스트는 어디서든 toast('문구') 한 가지 방식으로만 띄워요.
 * UX 라이팅 가이드: 해요체, 끝에 마침표를 쓰지 않아요.
 *   toast('좋아요를 누르지 못했어요')
 *   toast('저장한 핀을 불러오지 못했어요', { label: '다시 시도', onClick: refetch }) // 버튼이 있는 토스트
 */

export interface ToastAction {
  label: string
  onClick: () => void
}

interface ToastItem {
  id: number
  message: string
  action?: ToastAction
}

interface ToastState {
  items: ToastItem[]
  push: (message: string, action?: ToastAction) => void
  remove: (id: number) => void
}

const DURATION = 2000 // 약 2초 뒤 사라짐 (P-예외-01)
const ACTION_DURATION = 5000 // 버튼이 있으면 누를 시간을 더 줘요 (시간은 정책에 없어 임시 값)
let nextId = 1

export const useToastStore = create<ToastState>((set) => ({
  items: [],
  push: (message, action) => {
    const id = nextId++
    set((s) => ({ items: [...s.items.slice(-2), { id, message, action }] })) // 최대 3개
    setTimeout(
      () => set((s) => ({ items: s.items.filter((t) => t.id !== id) })),
      action ? ACTION_DURATION : DURATION,
    )
  },
  remove: (id) => set((s) => ({ items: s.items.filter((t) => t.id !== id) })),
}))

export const toast = (message: string, action?: ToastAction) =>
  useToastStore.getState().push(message, action)
