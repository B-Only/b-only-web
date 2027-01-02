import { useMutation } from '@tanstack/react-query'
import { signupTokenStorage } from '@/features/auth/store'
import { api } from '@/shared/api/client'

interface SignupInput {
  name: string
  statusMessage: string
  photo: Blob | null
  agreedTermIds: number[]
}

interface SignupResult {
  userId: number
  accessToken: string
  refreshToken: string
}

/** 가입 전이라 accessToken 대신 사용 */
const signupHeaders = () => ({ signupToken: signupTokenStorage.get() ?? '' })

const postProfileImage = (photo: Blob) => {
  const form = new FormData()
  form.append('file', photo, 'profile.jpg')
  form.append('purpose', 'PROFILE')
  return api.post<{ imageKey: string; imageUrl: string }>('/images', form, signupHeaders())
}

/** 사진을 먼저 올리고, 받은 키로 가입 */
const postSignup = async ({ name, statusMessage, photo, agreedTermIds }: SignupInput) => {
  const image = photo && (await postProfileImage(photo))
  return api.post<SignupResult>(
    '/auth/signup',
    {
      name,
      statusMessage: statusMessage || undefined,
      profileImageKey: image?.imageKey,
      agreedTermIds,
    },
    signupHeaders(),
  )
}

export const useSignupMutation = () => useMutation({ mutationFn: postSignup })
