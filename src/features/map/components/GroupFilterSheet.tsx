import type { Group } from '@/shared/types'
import { BottomSheet } from '@/shared/ui'
import { GroupAvatar } from './GroupAvatar'
import { NoGroupState } from './NoGroupState'

/** 모임 고르기 (1-5). 고른 모임의 핀과 목록만 보여줘요 */
export function GroupFilterSheet({
  open,
  groups,
  selectedId,
  onSelect,
  onClose,
}: {
  open: boolean
  groups: Group[]
  selectedId: number | null
  onSelect: (groupId: number | null) => void
  onClose: () => void
}) {
  const row = (id: number | null, name: string, imageUrl: string | null) => (
    <li key={id ?? 'all'}>
      <button
        type="button"
        aria-current={selectedId === id || undefined}
        onClick={() => onSelect(id)}
        className="text-body-2 rounded-button flex h-12.5 w-full items-center gap-2.5 px-2 text-left font-medium active:bg-gray-100"
      >
        {id === null ? (
          <span
            aria-hidden
            className="text-caption-2 flex size-9 items-center justify-center rounded-full bg-gray-800 font-bold text-white"
          >
            전체
          </span>
        ) : (
          <GroupAvatar name={name} imageUrl={imageUrl} className="size-9" />
        )}
        <span className="truncate">{name}</span>
      </button>
    </li>
  )

  return (
    <BottomSheet open={open} onClose={onClose} title="볼 지도를 골라 주세요" titleSize="sm">
      {groups.length ? (
        <ul className="-mx-2">
          {row(null, '전체', null)}
          {groups.map((g) => row(g.groupId, g.name, g.imageUrl))}
        </ul>
      ) : (
        <NoGroupState />
      )}
    </BottomSheet>
  )
}
