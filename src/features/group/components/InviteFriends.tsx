import { useNavigate } from 'react-router'
import type { CreatedGroup } from '@/features/group/api/createGroup'
import { GroupPhoto } from '@/features/group/components/GroupPhoto'
import { failMessage } from '@/shared/lib/text'
import { Button, toast } from '@/shared/ui'

/** 친구 초대. 모임-01 · 피그마 0-9 */
export function InviteFriends({ group }: { group: CreatedGroup }) {
  const navigate = useNavigate()

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(group.inviteLink)
      toast('링크를 복사했어요')
    } catch (error) {
      toast(failMessage('링크를 복사하지', error))
    }
  }

  return (
    <>
      <p className="text-body-3 text-text-tertiary flex h-11 shrink-0 items-center justify-end px-4">
        2/2
      </p>

      <div className="min-h-0 flex-1 overflow-y-auto px-6.5 pt-2 text-center">
        <h1 className="text-title-1 break-words break-keep">{group.name}에 친구를 초대해 보세요</h1>
        <p className="text-body-3 text-text-tertiary mt-1">
          링크를 받은 친구는 누르기만 하면 바로 들어와요
        </p>

        <div className="rounded-button bg-bg-sub mt-6 flex flex-col items-center px-4 py-5">
          <GroupPhoto name={group.name} imageUrl={group.imageUrl} />
          <p className="text-title-3 mt-3 max-w-full break-words">{group.name}</p>
          <p className="text-caption-1 text-text-tertiary mt-1">멤버 1명</p>
        </div>

        <div className="rounded-button bg-bg-sub mt-5 flex h-13 items-center gap-2 pr-1 pl-4">
          <p className="text-body-2 min-w-0 flex-1 truncate text-left">
            {group.inviteLink.replace(/^https?:\/\//, '')}
          </p>
          <button
            type="button"
            onClick={handleCopy}
            className="text-caption-1 rounded-button bg-blue-light-active text-blue-normal h-11 shrink-0 px-3 font-semibold"
          >
            링크 복사
          </button>
        </div>
        <p className="text-body-3 text-text-tertiary mt-2">
          초대 코드 <strong className="text-text-primary select-text">{group.inviteCode}</strong>
        </p>
      </div>

      <div className="shrink-0 px-6 pt-3">
        <Button fullWidth onClick={() => navigate(`/chats/${group.groupId}`, { replace: true })}>
          모임 시작하기
        </Button>
      </div>
    </>
  )
}
