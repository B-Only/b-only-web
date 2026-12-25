import type { RoomMessage } from '../types'

export const MAX_PHOTOS = 10 // 한 번에 보내는 사진 수 (P-채팅-03)
const MAX_PHOTO_BYTES = 20 * 1024 * 1024 // 장당 20MB
const PHOTO_NAME = /\.(jpe?g|png|heic|heif)$/i
const PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/heic', 'image/heif']

/** 사진 선택 화면에서 고를 수 있는 형식 */
export const PHOTO_ACCEPT = [...PHOTO_TYPES, '.jpg', '.jpeg', '.png', '.heic', '.heif'].join(',')

// HEIC 는 기기에 따라 type 이 비어 있어서 파일 이름으로도 확인해요
const isValidPhoto = (file: File) =>
  file.size <= MAX_PHOTO_BYTES &&
  (file.type ? PHOTO_TYPES.includes(file.type) : PHOTO_NAME.test(file.name))

/** 고른 사진 중 앞 10장에서 보낼 수 있는 것만 남겨요. 용량 · 형식이 안 맞는 사진만 빠져요 (2-2-1) */
export function pickPhotos(selected: File[]) {
  const first = selected.slice(0, MAX_PHOTOS)
  const files = first.filter(isValidPhoto)
  return { files, hasInvalid: files.length < first.length }
}

/** 크게 보기에서 넘겨 보는 사진 한 장 */
export interface RoomPhoto {
  id: string
  url: string
  senderName: string
  createdAt: string
}

export const photoId = (messageId: string, index: number) => `${messageId}:${index}`

/** 메시지에서 크게 볼 수 있는 사진만 시간순으로 모아요. 나간 멤버의 사진과 아직 못 보낸 사진은 빼요 */
export const collectPhotos = (messages: RoomMessage[]): RoomPhoto[] =>
  messages.flatMap((message) => {
    if (message.type !== 'IMAGE' || message.sendState) return []
    const { sender, createdAt } = message
    if (!sender || sender.hasLeft) return []
    return message.payload.imageUrls.map((url, i) => ({
      id: photoId(message.id, i),
      url,
      senderName: sender.name,
      createdAt,
    }))
  })
