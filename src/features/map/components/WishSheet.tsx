import { useState } from 'react'
import { cn } from '@/shared/lib/cn'
import type { Place } from '@/shared/types'
import { BottomSheet, Button, ErrorState } from '@/shared/ui'
import { usePlaceGroups } from '../api/places'
import type { PlaceGroup } from '../types'
import { GroupAvatar } from './GroupAvatar'
import { GroupRowsSkeleton } from './GroupRowsSkeleton'
import { WishIcon } from './icons'

/**
 * 어느 모임 위시에 담을지 고르기 (위시-01, 1-7-5-2)
 * 고르는 동안은 저장하지 않고, [완료]를 눌러야 저장해요. 그냥 닫으면 바꾼 게 사라져요.
 */
export function WishSheet({
  place,
  saving,
  onSave,
  onClose,
}: {
  place: Place
  saving: boolean
  /** 담을 모임 전체와, 그중 이번에 뺀 모임 */
  onSave: (groupIds: number[], removed: PlaceGroup[]) => void
  onClose: () => void
}) {
  const { data: groups, isError, isFetching, refetch } = usePlaceGroups(place.placeId)
  const [changes, setChanges] = useState<Record<number, boolean>>({}) // 누른 모임만 담아 둬요

  const isChecked = (g: PlaceGroup) => changes[g.groupId] ?? g.hasWish

  const complete = () => {
    if (!groups || saving) return
    if (groups.every((g) => isChecked(g) === g.hasWish)) return onClose()
    onSave(
      groups.filter(isChecked).map((g) => g.groupId),
      groups.filter((g) => g.hasWish && !isChecked(g)),
    )
  }

  return (
    <BottomSheet
      open
      onClose={saving ? undefined : onClose}
      title={place.name}
      description={
        place.status === 'CLOSED'
          ? '폐업한 장소라 이미 담은 모임에서 빼기만 할 수 있어요'
          : '담을 모임 위시를 골라 주세요'
      }
      showClose
      maxHeight="calc(100% - 160px)"
      footer={
        <Button fullWidth disabled={!groups} aria-busy={saving || undefined} onClick={complete}>
          {saving ? '저장 중' : '완료'}
        </Button>
      }
    >
      {groups ? (
        <ul>
          {groups.map((g) => (
            <GroupRow
              key={g.groupId}
              group={g}
              checked={isChecked(g)}
              // 약속 잡힌 모임과, 폐업한 곳을 안 담은 모임은 새로 담을 수 없어요
              blocked={!g.hasWish && (g.hasPlanHere || place.status === 'CLOSED')}
              saving={saving}
              onToggle={() =>
                setChanges((now) => ({ ...now, [g.groupId]: !(now[g.groupId] ?? g.hasWish) }))
              }
            />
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

function GroupRow({
  group,
  checked,
  blocked,
  saving,
  onToggle,
}: {
  group: PlaceGroup
  checked: boolean
  blocked: boolean
  saving: boolean
  onToggle: () => void
}) {
  const note = group.hasPlanHere ? '약속 잡힌 곳' : group.hasVisited ? '다녀온 곳' : null

  return (
    <li>
      <button
        type="button"
        aria-pressed={checked}
        disabled={blocked || saving}
        onClick={onToggle}
        className={cn('flex h-15 w-full items-center gap-3 text-left', blocked && 'opacity-40')}
      >
        <GroupAvatar name={group.name} imageUrl={group.imageUrl} />
        <span className="min-w-0 flex-1">
          <span className="text-body-2 block truncate font-bold">{group.name}</span>
          {note && <span className="text-caption block text-gray-500">{note}</span>}
        </span>
        <span className="text-pin-wish flex size-7 shrink-0 items-center justify-center rounded-full bg-gray-100">
          <WishIcon filled={checked} className="size-4" />
        </span>
      </button>
    </li>
  )
}
