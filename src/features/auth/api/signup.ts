import { useMutation } from '@tanstack/react-query'
import { signupTokenStorage } from '@/features/auth/store'
import { api } from '@/shared/api/client'
import { uploadImage } from '@/shared/api/images'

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

/** 사진을 먼저 올리고, 받은 키로 가입 */
const postSignup = async ({ name, statusMessage, photo, agreedTermIds }: SignupInput) => {
  const image = photo && (await uploadImage(photo, 'PROFILE', signupHeaders()))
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
