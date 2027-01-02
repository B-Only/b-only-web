import { useState, type FormEvent } from 'react'
import { useBlocker, useNavigate } from 'react-router'
import { SignupHeader } from '@/features/auth'
import { useInvitationQuery, useJoinGroupMutation } from '@/features/group/api/invitation'
import { InvitationCard, InvitationCardSkeleton } from '@/features/group/components/InvitationCard'
import { InviteCodeInput } from '@/features/group/components/InviteCodeInput'
import { ApiError } from '@/shared/api/types'
import { failMessage } from '@/shared/lib/text'
import { useDelayedFlag } from '@/shared/lib/useDelayedFlag'
import { Button, ErrorState, Spinner, toast } from '@/shared/ui'

/** 초대 코드 입력. 모임-02 · 피그마 0-6 */
export function JoinByCode() {
  const navigate = useNavigate()
  const [code, setCode] = useState('')
  const [isPasteFailed, setIsPasteFailed] = useState(false)
  const { data: invitation, error, isLoading, isFetching, refetch } = useInvitationQuery(code)
  const { mutate: joinGroup, isPending: isJoining } = useJoinGroupMutation()

  const showSkeleton = useDelayedFlag(isLoading)
  const isWrongCode = error instanceof ApiError && error.status === 404

  // 참여하는 중에는 뒤로 가기 막기
  useBlocker(({ historyAction }) => isJoining && historyAction === 'POP')

  const handleChange = (nextCode: string) => {
    setCode(nextCode)
    setIsPasteFailed(false)
  }

  const handlePasteFail = () => {
    setCode('')
    setIsPasteFailed(true)
  }

  const goToChat = (groupId: number) => navigate(`/chats/${groupId}`, { replace: true })

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!invitation) return
    if (invitation.isMember) {
      goToChat(invitation.groupId)
      return
    }
    joinGroup(code, {
      onSuccess: ({ groupId }) => goToChat(groupId),
      onError: (joinError) => toast(failMessage('모임에 참여하지', joinError)),
    })
  }

  return (
    <form className="flex min-h-0 flex-1 flex-col" onSubmit={handleSubmit}>
      {/* 참여하는 중에는 전부 못 누름 */}
      <fieldset disabled={isJoining} className="contents">
        <SignupHeader onBack={() => navigate(-1)} />

        <div className="min-h-0 flex-1 overflow-y-auto px-6.5 pt-2">
          <h1 className="text-title-1">초대 코드를 입력해 주세요</h1>
          <p className="text-body-3 text-text-tertiary mt-1 break-keep">
            초대 링크를 붙여넣기 해도 링크 뒷자리에 있는 코드만 들어가요
          </p>

          <div className="mt-6">
            <InviteCodeInput
              value={code}
              isInvalid={isWrongCode}
              onChange={handleChange}
              onPasteFail={handlePasteFail}
            />
          </div>

          {isPasteFailed && (
            <p role="alert" className="text-caption-1 text-danger mt-2">
              붙여넣은 내용에서 초대 코드를 찾지 못했어요
            </p>
          )}
          {isWrongCode && (
            <p role="alert" className="text-caption-1 text-danger mt-2 break-keep">
              초대 코드를 찾을 수 없어요. 만료됐거나 잘못 입력했을 수 있어요
            </p>
          )}

          <div className="mt-6">
            {showSkeleton && <InvitationCardSkeleton />}
            {invitation && <InvitationCard invitation={invitation} />}
            {invitation?.isMember && (
              <p className="text-caption-1 mt-3">이미 참여 중인 모임이에요</p>
            )}
            {error && !isWrongCode && (
              <ErrorState onRetry={() => refetch()} retrying={isFetching} />
            )}
          </div>
        </div>

        <div className="shrink-0 px-6 pt-3">
          <Button type="submit" fullWidth disabled={!invitation}>
            {isJoining && <Spinner className="size-4" />}
            {isJoining ? '참여하는 중' : invitation?.isMember ? '채팅방으로 가기' : '참여하기'}
          </Button>
        </div>
      </fieldset>
    </form>
  )
}
