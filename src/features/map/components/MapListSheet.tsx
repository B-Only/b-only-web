import { useState, type ReactNode } from 'react'
import { cn } from '@/shared/lib/cn'
import { formatConfirmedDay, formatPastDay } from '@/shared/lib/date'
import { formatCollecting, formatLikes, formatResponded } from '@/shared/lib/text'
import { useDelayedFlag } from '@/shared/lib/useDelayedFlag'
import type { Place } from '@/shared/types'
import { BottomSheet, EmptyState, ErrorState, Skeleton, type SheetSnap } from '@/shared/ui'
import type { toLists, WishGroup } from '../lib/lists'
import { KIND_LABEL } from '../lib/messages'
import type { KindFilter } from '../store'
import type {
  AppointmentRecord,
  MomentRecord,
  PlaceRecord,
  RecordGroup,
  WishRecord,
} from '../types'
import { GroupAvatar } from './GroupAvatar'
import { LikeIcon, NoAppointmentArt, NoMomentArt, NoWishArt } from './icons'
import { NoGroupState } from './NoGroupState'

export type ListTab = Exclude<KindFilter, 'all'>
export const LIST_SHEET_HEIGHT = 156 // 접힌 높이 : 손잡이 + 목록 탭 + 그 위에 떠 있는 하단 탭
const TABS: ListTab[] = ['wish', 'appointment', 'moment']
const WISH_PREVIEW = 3 // 모임마다 3개까지 보여주고 [더보기] (P-목록-01)

/** 지도 아래 목록 시트 (지도-01 · 05). 모임 필터만 적용돼요 */
export function MapListSheet({
  snap,
  onSnapChange,
  tab,
  onTabChange,
  lists,
  hasNoGroup,
  isError,
  isRetrying,
  onRetry,
  onSelect,
  onLike,
}: {
  snap: SheetSnap
  onSnapChange: (snap: SheetSnap) => void
  tab: ListTab
  onTabChange: (tab: ListTab) => void
  /** 불러오는 중이거나 실패하면 undefined */
  lists?: ReturnType<typeof toLists>
  hasNoGroup: boolean
  isError: boolean
  isRetrying: boolean
  onRetry: () => void
  onSelect: (place: Place, record: PlaceRecord) => void
  onLike: (wish: WishRecord) => void
}) {
  const expanded = snap === 'expanded'
  const showSkeleton = useDelayedFlag(!lists && !isError)

  const content = () => {
    if (!lists) {
      if (isError) return <ErrorState onRetry={onRetry} retrying={isRetrying} />
      return showSkeleton ? <ListSkeleton tab={tab} /> : null
    }
    if (hasNoGroup) return <NoGroupState />
    if (!lists.counts[tab]) return <EmptyState {...EMPTY[tab]} />
    if (tab === 'wish') {
      return (
        <ul className="space-y-3">
          {lists.wishGroups.map((group) => (
            <WishGroupCard
              key={group.group.groupId}
              {...group}
              onSelect={onSelect}
              onLike={onLike}
            />
          ))}
        </ul>
      )
    }
    return (
      <ul className="divide-line divide-y">
        {(tab === 'appointment' ? lists.appointments : lists.moments).map(({ place, record }) => (
          <RecordRow
            key={record.type === 'APPOINTMENT' ? record.appointmentId : record.momentId}
            place={place}
            group={record.group}
            detail={record.type === 'APPOINTMENT' ? appointmentText(record) : momentText(record)}
            onClick={() => onSelect(place, record)}
          />
        ))}
      </ul>
    )
  }

  return (
    <BottomSheet
      open
      mode="docked"
      title="저장한 장소 목록"
      collapsedHeight={LIST_SHEET_HEIGHT}
      expandedHeight="calc(100% - 160px)" // 검색창 · 필터 · 지도 위쪽은 항상 보여요
      snap={snap}
      onSnapChange={onSnapChange}
    >
      <div className="bg-bg sticky top-0 z-10 pb-3">
        <div role="tablist" className="bg-segment rounded-input flex gap-1 p-[3px]">
          {TABS.map((value) => {
            const selected = expanded && tab === value
            return (
              <button
                key={value}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => {
                  onTabChange(value)
                  onSnapChange('expanded')
                }}
                className={cn(
                  'text-body-2 rounded-button flex h-8 flex-1 items-center justify-center gap-1 font-medium',
                  selected || !expanded ? 'bg-bg' : 'text-gray-500',
                )}
              >
                {KIND_LABEL[value]}
                <CountBadge
                  selected={selected}
                  count={lists?.counts[value]}
                  loading={showSkeleton}
                />
              </button>
            )
          })}
        </div>
      </div>
      {/* 끝까지 내리면 마지막 줄이 하단 탭 위로 올라와요 */}
      {expanded && <div className="pb-(--bottom-tab-space)">{content()}</div>}
    </BottomSheet>
  )
}

/** 1-2 · 1-3 · 1-4 빈 화면 */
const EMPTY: Record<ListTab, { icon: ReactNode; title: string; description: string }> = {
  wish: {
    icon: <NoWishArt className="size-24" />,
    title: '아직 담은 위시가 없어요',
    description: '장소를 검색해서 위시에 담아보세요',
  },
  appointment: {
    icon: <NoAppointmentArt className="size-24" />,
    title: '아직 잡힌 약속이 없어요',
    description: '위시에서 [약속 잡기]로 만들 수 있어요',
  },
  moment: {
    icon: <NoMomentArt className="size-24" />,
    title: '아직 모먼트가 없어요',
    description: '약속에 다녀오면 함께 찍은 사진으로 모먼트가 만들어져요',
  },
}

const appointmentText = (record: AppointmentRecord) =>
  record.status === 'CONFIRMED' && record.date
    ? formatConfirmedDay(record.date)
    : `날짜 정하는 중 · ${formatResponded(record.respondedCount, record.memberCount)}`

const momentText = (record: MomentRecord) =>
  record.isOpened
    ? formatPastDay(record.visitedAt)
    : `${formatPastDay(record.visitedAt)} · ${formatCollecting(record.uploadedCount, record.memberCount)}`

function CountBadge({
  count,
  selected,
  loading,
}: {
  count?: number
  selected: boolean
  loading: boolean
}) {
  return (
    <span
      className={cn(
        'text-caption-2 flex h-4.5 min-w-4.5 items-center justify-center rounded-full px-1 font-bold',
        count === undefined
          ? 'bg-gray-200'
          : selected
            ? 'bg-primary text-white'
            : 'bg-blue-light-active text-gray-700',
        loading && 'animate-pulse',
      )}
    >
      {count}
    </span>
  )
}

function WishGroupCard({
  group,
  items,
  onSelect,
  onLike,
}: WishGroup & {
  onSelect: (place: Place, record: PlaceRecord) => void
  onLike: (wish: WishRecord) => void
}) {
  const [showAll, setShowAll] = useState(false)
  const visible = showAll ? items : items.slice(0, WISH_PREVIEW)

  return (
    <li className="rounded-card border-line shadow-tab border px-3 pt-4 pb-4">
      <h3 className="text-body-1 font-bold">{group.name}</h3>
      <ul className="divide-line divide-y">
        {visible.map(({ place, record }) => (
          <li key={record.wishId} className="flex">
            <button
              type="button"
              onClick={() => onSelect(place, record)}
              className="flex min-w-0 flex-1 items-center py-2.5 text-left"
            >
              <PlaceText
                name={place.name}
                detail={formatLikes(record.likeCount, group.memberCount)}
              />
            </button>
            <button
              type="button"
              aria-label={`${place.name} 좋아요 ${record.likeCount}`}
              aria-pressed={record.isLikedByMe}
              onClick={() => onLike(record)}
              className={cn(
                'text-body-2 flex shrink-0 items-center gap-1 pl-3',
                record.isLikedByMe ? 'text-primary' : 'text-gray-500',
              )}
            >
              <LikeIcon filled={record.isLikedByMe} className="size-4" />
              {record.likeCount}
            </button>
          </li>
        ))}
      </ul>
      {items.length > WISH_PREVIEW && (
        <button
          type="button"
          onClick={() => setShowAll(!showAll)}
          className="text-caption rounded-button relative mt-1 h-8 w-full bg-[#d9d9d9] font-medium text-white after:absolute after:inset-x-0 after:-inset-y-1.5"
        >
          {showAll ? '접기' : '더보기'}
        </button>
      )}
    </li>
  )
}

function RecordRow({
  place,
  group,
  detail,
  onClick,
}: {
  place: Place
  group: RecordGroup
  detail: string
  onClick: () => void
}) {
  return (
    <li>
      <button
        type="button"
        onClick={onClick}
        className="flex w-full items-center gap-2.5 py-3 text-left"
      >
        <GroupAvatar name={group.name} imageUrl={group.imageUrl} className="size-9" />
        <PlaceText name={place.name} detail={`${group.name} · ${detail}`} />
      </button>
    </li>
  )
}

function PlaceText({ name, detail }: { name: ReactNode; detail: ReactNode }) {
  return (
    <span className="min-w-0 flex-1">
      <span className="text-body-2 block truncate font-bold">{name}</span>
      <span className="text-caption block truncate text-gray-500">{detail}</span>
    </span>
  )
}

/** 불러오는 중 : 위시는 모임 카드, 약속 · 모먼트는 모임 사진이 있는 줄 모양 (1-2 · 1-3 · 1-4) */
function ListSkeleton({ tab }: { tab: ListTab }) {
  if (tab === 'wish') {
    return (
      <div className="space-y-3">
        {[0, 1].map((card) => (
          <div key={card} className="rounded-card border-line border px-3 py-4">
            <Skeleton className="my-1 h-4 w-2/5" />
            {[0, 1, 2].map((row) => (
              <div key={row} className="flex items-center gap-3 py-2.5">
                <TextSkeleton />
                <Skeleton className="h-3.5 w-7 rounded-full" />
              </div>
            ))}
          </div>
        ))}
      </div>
    )
  }
  return [0, 1, 2, 3, 4].map((row) => (
    <div key={row} className="flex items-center gap-2.5 py-3">
      <Skeleton className="size-9 shrink-0 rounded-full" />
      <TextSkeleton />
    </div>
  ))
}

/** PlaceText 자리 : 장소 이름 + 설명 */
const TextSkeleton = () => (
  <div className="flex-1 space-y-2">
    <Skeleton className="h-3.5 w-3/5" />
    <Skeleton className="h-2.5 w-2/5" />
  </div>
)
