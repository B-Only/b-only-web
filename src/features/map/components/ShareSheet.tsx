import { useState } from 'react'
import { cn } from '@/shared/lib/cn'
import type { Group } from '@/shared/types'
import { BottomSheet, Button, ErrorState } from '@/shared/ui'
import { useChatGroups } from '../api/share'
import { GroupAvatar } from './GroupAvatar'
import { GroupRowsSkeleton } from './GroupRowsSkeleton'

/** 장소를 보낼 채팅방 고르기 (지도-08, 1-7-7). 한 번에 한 곳만 보내요 */
export function ShareSheet({
  sending,
  onSend,
  onClose,
}: {
  sending: boolean
  onSend: (group: Group) => void
  onClose: () => void
}) {
  const { data: groups, isError, isFetching, refetch } = useChatGroups()
  const [chosenId, setChosenId] = useState<number | null>(null)
  const chosen = groups?.find((g) => g.groupId === chosenId) // 그 사이 없어진 모임이면 선택이 풀려요

  return (
    <BottomSheet
      open
      onClose={sending ? undefined : onClose}
      title="채팅방에 공유"
      showClose
      maxHeight="calc(100% - 160px)"
      footer={
        <Button
          fullWidth
          disabled={!chosen}
          loading={sending}
          onClick={() => chosen && onSend(chosen)}
        >
          보내기
        </Button>
      }
    >
      {groups ? (
        <ul role="radiogroup" aria-label="채팅방" className="divide-line divide-y">
          {groups.map((g) => (
            <li key={g.groupId} role="presentation">
              <button
                type="button"
                role="radio"
                aria-checked={g.groupId === chosenId}
                disabled={sending}
                onClick={() => setChosenId(g.groupId)}
                className="flex h-15 w-full items-center gap-3 text-left"
              >
                <GroupAvatar name={g.name} imageUrl={g.imageUrl} />
                <span className="flex min-w-0 flex-1 items-baseline gap-1.5">
                  <span className="text-body-2 truncate font-bold">{g.name}</span>
                  <span className="text-body-2 text-gray-500">{g.memberCount}</span>
                </span>
                <span
                  aria-hidden
                  className={cn(
                    'size-5 shrink-0 rounded-full border-gray-500',
                    g.groupId === chosenId ? 'border-6' : 'border-[1.5px]',
                  )}
                />
              </button>
            </li>
          ))}
        </ul>
      ) : isError ? (
        <ErrorState onRetry={() => refetch()} retrying={isFetching} />
      ) : (
        <GroupRowsSkeleton />
      )}
    </BottomSheet>
  )
}
