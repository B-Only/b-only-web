import { api } from '@/shared/api/client'

export type ImagePurpose = 'PROFILE' | 'GROUP' | 'CHAT' | 'MOMENT'

/** 사진 업로드. 받은 imageKey를 다른 API에 전달 */
export const uploadImage = (
  photo: Blob,
  purpose: ImagePurpose,
  headers?: Record<string, string>,
) => {
  const form = new FormData()
  form.append('file', photo, 'photo.jpg')
  form.append('purpose', purpose)
  return api.post<{ imageKey: string; imageUrl: string }>('/images', form, headers)
}
