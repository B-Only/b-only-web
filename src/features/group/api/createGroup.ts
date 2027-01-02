import { useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '@/shared/api/client'
import { uploadImage } from '@/shared/api/images'
import { queryKeys } from '@/shared/api/queryKeys'

export interface CreatedGroup {
  groupId: number
  name: string
  imageUrl: string | null
  inviteCode: string
  inviteLink: string
}

/** 사진이 있으면 먼저 올리고 모임 생성 */
const postGroup = async ({ name, photo }: { name: string; photo: Blob | null }) => {
  const image = photo && (await uploadImage(photo, 'GROUP'))
  return api.post<CreatedGroup>('/groups', { name, profileImageKey: image?.imageKey })
}

export const useCreateGroupMutation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: postGroup,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.groups() }),
  })
}
