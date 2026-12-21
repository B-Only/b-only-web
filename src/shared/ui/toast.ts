import { create } from 'zustand'

/**
 * 토스트는 어디서든 toast('문구') 한 가지 방식으로만 띄워요.
 * UX 라이팅 가이드: 해요체, 끝에 마침표를 쓰지 않아요.
 *   toast('좋아요를 누르지 못했어요')
 */

interface ToastItem {
  id: number
  message: string
}

interface ToastState {
  items: ToastItem[]
  push: (message: string) => void
  remove: (id: number) => void
}

const DURATION = 2000 // 약 2초 뒤 사라짐 (P-예외-01)
let nextId = 1

export const useToastStore = create<ToastState>((set) => ({
  items: [],
  push: (message) => {
    const id = nextId++
    set((s) => ({ items: [...s.items.slice(-2), { id, message }] })) // 최대 3개
    setTimeout(() => set((s) => ({ items: s.items.filter((t) => t.id !== id) })), DURATION)
  },
  remove: (id) => set((s) => ({ items: s.items.filter((t) => t.id !== id) })),
}))

export const toast = (message: string) => useToastStore.getState().push(message)
