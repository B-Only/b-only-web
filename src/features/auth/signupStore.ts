// 가입이 끝날 때까지 입력값을 기억
import { create } from 'zustand'

/** 가입 중 입력값. 새로고침하면 초기화 */
interface SignupState {
  agreedTermIds: number[]
  name: string
  statusMessage: string
  photo: Blob | null
  /** 화면 표시용 사진 주소 */
  photoUrl: string | null
  setAgreedTermIds: (ids: number[]) => void
  setName: (name: string) => void
  setStatusMessage: (statusMessage: string) => void
  setPhoto: (photo: Blob | null) => void
}

export const useSignupStore = create<SignupState>((set, get) => ({
  agreedTermIds: [],
  name: '',
  statusMessage: '',
  photo: null,
  photoUrl: null,
  setAgreedTermIds: (ids) => set({ agreedTermIds: ids }),
  setName: (name) => set({ name }),
  setStatusMessage: (statusMessage) => set({ statusMessage }),
  setPhoto: (photo) => {
    const { photoUrl } = get()
    if (photoUrl) URL.revokeObjectURL(photoUrl)
    set({ photo, photoUrl: photo && URL.createObjectURL(photo) })
  },
}))
