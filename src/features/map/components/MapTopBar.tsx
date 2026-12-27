import { useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router'
import { cn } from '@/shared/lib/cn'
import type { Group } from '@/shared/types'
import { useHasUnread } from '../api/notifications'
import { KIND_LABEL, PLACE_LABEL } from '../lib/messages'
import type { KindFilter, MapFilter, PlaceFilter } from '../store'
import { GroupAvatar } from './GroupAvatar'
import { BellIcon, ChevronDownIcon, ChevronRightIcon, SearchIcon } from './icons'

const KINDS: { value: KindFilter; label: string }[] = [
  { value: 'all', label: '전체' },
  { value: 'wish', label: KIND_LABEL.wish },
  { value: 'appointment', label: KIND_LABEL.appointment },
  { value: 'moment', label: KIND_LABEL.moment },
]
const PLACES = Object.entries(PLACE_LABEL) as [NonNullable<PlaceFilter>, string][]

/** 지도 위쪽 : 검색창 · 모임 고르기 · 알림 · 필터 칩 (지도-01 · 02) */
export function MapTopBar({
  filter,
  group,
  onChange,
  onOpenGroups,
}: {
  filter: MapFilter
  /** 고른 모임. 없으면 전체 */
  group?: Group
  onChange: (next: Partial<MapFilter>) => void
  onOpenGroups: () => void
}) {
  const navigate = useNavigate()
  const hasUnread = useHasUnread()
  const [kindsOpen, setKindsOpen] = useState(false)

  return (
    // 버튼이 없는 빈 곳은 지도를 만질 수 있게 해요
    <div className="pointer-events-none absolute inset-x-0 top-0 z-10 pt-4 *:pointer-events-auto">
      <div className="flex items-center gap-2 px-6">
        <div className="bg-bg shadow-float flex h-11 min-w-0 flex-1 items-center rounded-full pr-2.5">
          <button
            type="button"
            onClick={() => navigate('/map/search')}
            className="text-body-1 flex h-full min-w-0 flex-1 items-center gap-2 pl-4 text-gray-500"
          >
            <SearchIcon className="size-5 shrink-0 text-gray-800" />
            장소, 동네 검색
          </button>
          <button
            type="button"
            aria-label={group ? `모임 고르기, 지금 ${group.name}` : '모임 고르기'}
            onClick={onOpenGroups}
            className="flex h-full shrink-0 items-center"
          >
            {group ? (
              <GroupAvatar
                name={group.name}
                imageUrl={group.imageUrl}
                label="initial"
                className="size-7.5"
              />
            ) : (
              <span className="text-body-3 border-primary text-primary flex h-6.5 items-center gap-0.5 rounded-full border-[1.5px] pr-2 pl-3 font-bold">
                모임 <ChevronDownIcon className="size-3.5" />
              </span>
            )}
          </button>
        </div>
        <button
          type="button"
          aria-label={hasUnread ? '알림, 안 읽은 알림 있음' : '알림'}
          onClick={() => navigate('/notifications')}
          className="bg-bg shadow-float flex size-11 shrink-0 items-center justify-center rounded-full text-gray-800"
        >
          <BellIcon hasUnread={hasUnread} className="size-6" />
        </button>
      </div>

      {/* 칩이 넘치면 가로로 스크롤. 위아래 여백은 그림자가 잘리지 않게 하고 누르는 곳도 넓혀요 */}
      <div className="flex w-fit max-w-full [scrollbar-width:none] gap-1 overflow-x-auto px-6 pt-2 pb-3">
        {kindsOpen ? (
          KINDS.map(({ value, label }) => (
            <Chip
              key={value}
              muted={value === 'all'}
              selected={filter.kind === value}
              onClick={() => {
                setKindsOpen(false)
                if (filter.kind !== value) onChange({ kind: value })
              }}
            >
              {label}
            </Chip>
          ))
        ) : (
          <Chip muted expanded={false} onClick={() => setKindsOpen(true)}>
            {KINDS.find((k) => k.value === filter.kind)?.label}
            <ChevronRightIcon className="-mr-1 size-3.5" />
          </Chip>
        )}
        {kindsOpen && <span aria-hidden className="mx-1 my-1.5 w-px shrink-0 bg-gray-500" />}
        {PLACES.map(([value, label]) => (
          <Chip
            key={value}
            selected={filter.place === value}
            onClick={() => onChange({ place: filter.place === value ? null : value })}
          >
            {label}
          </Chip>
        ))}
      </div>
    </div>
  )
}

function Chip({
  muted,
  selected,
  expanded,
  onClick,
  children,
}: {
  /** 종류 칩을 여는 맨 앞 칩. 회색이에요 */
  muted?: boolean
  selected?: boolean
  expanded?: boolean
  onClick: () => void
  children: ReactNode
}) {
  return (
    <button
      type="button"
      aria-pressed={expanded === undefined ? selected : undefined}
      aria-expanded={expanded}
      onClick={onClick}
      className={cn(
        'text-body-2 shadow-float relative flex h-6.5 shrink-0 items-center gap-0.5 rounded-full border px-3',
        'after:absolute after:inset-x-0 after:-inset-y-2', // 보이는 크기는 26px, 누르는 곳은 42px
        muted
          ? 'border-transparent bg-gray-400 text-white'
          : selected
            ? 'bg-bg border-gray-600 font-medium text-gray-900'
            : 'bg-bg border-transparent text-gray-500',
      )}
    >
      {children}
    </button>
  )
}
