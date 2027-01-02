import { useEffect, useRef } from 'react'
import { useNavigate } from 'react-router'
import { useAuthStore } from '@/features/auth'
import { useInvitationQuery, useJoinGroupMutation } from '@/features/group/api/invitation'
import { GroupPhoto } from '@/features/group/components/GroupPhoto'
import { InviteLoadFail, WrongInviteLink } from '@/features/group/components/InviteLinkError'
import { ApiError } from '@/shared/api/types'
import { failMessage } from '@/shared/lib/text'
import { useDelayedFlag } from '@/shared/lib/useDelayedFlag'
import { Button, Skeleton, Spinner, toast } from '@/shared/ui'

/** 초대 링크로 들어온 화면. 모임-03 · 피그마 0-10. code가 null이면 잘못된 링크 */
export function InviteLink({ code }: { code: string | null }) {
  const navigate = useNavigate()
  const isLoggedIn = useAuthStore((s) => s.isLoggedIn)
  const { data: invitation, error, isLoading, refetch } = useInvitationQuery(code ?? '')
  const { mutate: joinGroup, isPending: isJoining } = useJoinGroupMutation()
  const showSkeleton = useDelayedFlag(isLoading)
  const hasMoved = useRef(false)

  // 이미 참여 중이면 바로 채팅방으로
  const joinedGroupId = isLoggedIn && invitation?.isMember ? invitation.groupId : null
  useEffect(() => {
    if (joinedGroupId === null || hasMoved.current) return
    hasMoved.current = true
    toast('이미 참여 중인 모임이에요')
    navigate(`/chats/${joinedGroupId}`, { replace: true })
  }, [joinedGroupId, navigate])

  const startBonly = () => navigate(isLoggedIn ? '/map' : '/login', { replace: true })

  if (!code || (error instanceof ApiError && error.status === 404)) {
    return <WrongInviteLink onStart={startBonly} />
  }
  if (error) {
    return <InviteLoadFail onRetry={() => refetch()} onStart={startBonly} />
  }
  if (joinedGroupId !== null) return null

  const handleJoin = () => {
    // TODO: 로그인 후 자동 참여 연결
    if (!isLoggedIn) {
      navigate('/login')
      return
    }
    joinGroup(code, {
      onSuccess: ({ groupId }) => {
        hasMoved.current = true
        navigate(`/chats/${groupId}`, { replace: true })
      },
      onError: (joinError) => toast(failMessage('모임에 참여하지', joinError)),
    })
  }

  return (
    <>
      <div className="min-h-0 flex-1 overflow-y-auto px-6.5 pt-4">
        {showSkeleton && (
          <div className="pt-6">
            <Skeleton className="h-6 w-56" />
            <Skeleton className="mt-2 h-6 w-36" />
            <Skeleton className="mt-3 h-4 w-64" />
            <Skeleton className="mt-6 h-52" />
          </div>
        )}
        {invitation && (
          <>
            <h1 className="text-title-1 break-words break-keep">{invitation.name}에 초대됐어요</h1>
            <p className="text-body-3 text-text-tertiary mt-1">
              참여하면 모임 지도와 채팅방을 같이 쓸 수 있어요
            </p>
            {/* 테두리 그라데이션은 바깥 배경으로 표현. 안쪽 모서리 9px = 바깥 12px - 테두리 3px */}
            <div className="rounded-button from-blue-light-active to-blue-normal mt-6 bg-linear-to-r p-0.75">
              <div className="bg-bg flex flex-col items-center rounded-[9px] px-4 py-6">
                <GroupPhoto name={invitation.name} imageUrl={invitation.imageUrl} />
                <p className="text-title-3 mt-4 max-w-full text-center break-words">
                  {invitation.name}
                </p>
                <p className="text-body-3 text-text-tertiary mt-1">
                  멤버 {invitation.memberCount}명
                </p>
              </div>
            </div>
          </>
        )}
      </div>

      <div className="shrink-0 px-6 pt-3">
        <Button fullWidth disabled={!invitation || isJoining} onClick={handleJoin}>
          {isJoining && <Spinner className="size-4" />}
          {isJoining ? '참여하는 중' : '참여하기'}
        </Button>
      </div>
    </>
  )
}
