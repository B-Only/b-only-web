import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { CODE_LENGTH } from '@/features/group/inviteCode'
import { api } from '@/shared/api/client'
import { queryKeys } from '@/shared/api/queryKeys'

export interface Invitation {
  groupId: number
  name: string
  imageUrl: string | null
  memberCount: number
  invitedBy?: string
  /** 이미 참여 중인 모임. 로그인했을 때만 옴 */
  isMember?: boolean
}

const getInvitation = (code: string) => api.get<Invitation>(`/groups/invitations/${code}`)

/** 초대받은 모임 미리보기. 6자리를 채우면 조회 */
export const useInvitationQuery = (code: string) =>
  useQuery({
    queryKey: queryKeys.invitation(code),
    queryFn: () => getInvitation(code),
    enabled: code.length === CODE_LENGTH,
  })

const postJoin = (code: string) =>
  api.post<{ groupId: number; alreadyMember: boolean }>(`/groups/invitations/${code}/join`)

export const useJoinGroupMutation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: postJoin,
    onSuccess: (_, code) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.groups() })
      queryClient.invalidateQueries({ queryKey: queryKeys.invitation(code) })
    },
  })
}
