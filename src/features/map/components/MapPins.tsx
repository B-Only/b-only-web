import { memo } from 'react'
import { cn } from '@/shared/lib/cn'
import type { PlaceCardType } from '@/shared/types'
import { PIN_PRIORITY, type Pin, type PinSpot } from '../lib/pins'
import { LockIcon, PinIcon } from './icons'
import { MapMarker } from './MapView'

/**
 * 지도 핀 (지도-01 · 03)
 * 크기는 확대 정도와 상관없이 20px, 선택하면 32px 이고 이름이 보여요.
 * 저장 안 한 곳은 선택하지 않아도 이름이 보여요. 같은 자리에 겹친 핀은 빼요 (1-1-6).
 */
export const MapPins = memo(function MapPins({
  spots,
  selected,
  showNames,
  showCategory,
  onSelect,
}: {
  spots: PinSpot[]
  /** 열린 카드의 장소. 그 핀이 커져요 */
  selected?: { spotKey: string; placeId: number }
  /** 검색 지도 : 모든 핀에 이름을 보여줘요 (1-12-2) */
  showNames?: boolean
  /** 일반 핀에 업종 아이콘을 써요. 장소 필터를 눌렀을 때만 (피그마 아이콘 정리) */
  showCategory?: boolean
  onSelect: (spot: PinSpot) => void
}) {
  return spots.map((spot) => {
    const isSelected = selected?.spotKey === spot.key
    const selectedId = isSelected ? selected.placeId : undefined
    // 나란한 핀의 이름이 겹치지 않게 한 자리에 하나만 보여줘요
    const isPlainPlace = spot.placeIds.length === 1 && !spot.pins[0].isSaved
    const namedId =
      selectedId ?? (showNames || isPlainPlace ? spot.pins[0].place.placeId : undefined)
    return (
      <MapMarker
        key={spot.key}
        position={spot}
        title={spot.pins.map((pin) => pin.place.name).join(', ')}
        // 선택 > 약속 > 위시 > 모먼트 > 일반
        zIndex={isSelected ? 10 : 1 + Math.max(...spot.pins.map((pin) => PIN_PRIORITY[pin.kind]))}
        onClick={() => onSelect(spot)}
      >
        {/* 핀은 작아도 누르기 쉽게 여백을 둬요 */}
        <span className="flex items-center p-2">
          {spot.pins.map((pin, i) => (
            <PinShape
              key={pin.place.placeId}
              pin={pin}
              selected={selectedId === pin.place.placeId}
              showName={namedId === pin.place.placeId}
              showCategory={showCategory}
              className={i > 0 ? '-ml-1.5' : 'z-10'}
            />
          ))}
        </span>
      </MapMarker>
    )
  })
})

const PIN_COLOR: Record<PlaceCardType, string> = {
  wish: 'bg-pin-wish text-gray-900',
  plan: 'bg-pin-plan text-gray-900',
  moment: 'bg-pin-moment text-gray-900',
  basic: 'bg-[#e3e2e8] text-[#3c3c3e]',
}
const VARIANT_COLOR: Record<NonNullable<Pin['variant']>, string> = {
  today: 'bg-pin-today text-gray-900',
  locked: 'bg-[#e2e2e2] text-[#555555]',
}

function PinShape({
  pin: { place, kind, variant, hasDot },
  selected,
  showName,
  showCategory,
  className,
}: {
  pin: Pin
  selected: boolean
  showName: boolean
  showCategory?: boolean
  className?: string
}) {
  const color =
    place.status === 'CLOSED'
      ? 'bg-line text-gray-500' // 폐업 (P-지도-08)
      : selected && kind === 'basic'
        ? 'bg-[#3c3c3e] text-white'
        : variant
          ? VARIANT_COLOR[variant]
          : PIN_COLOR[kind]
  // 핀 지름의 60%. 테두리보다 안쪽 칸이 좁아서 줄어들지 않게 해요
  const iconSize = selected ? 'size-[19.2px] shrink-0' : 'size-3 shrink-0'
  return (
    <span
      className={cn(
        'shadow-float relative flex shrink-0 items-center justify-center rounded-full border-white',
        selected ? 'z-20 size-8 border-[2.5px]' : 'size-5 border-[1.8px]',
        color,
        className,
      )}
    >
      {variant === 'locked' ? (
        <LockIcon className={iconSize} />
      ) : (
        <PinIcon
          kind={kind}
          category={showCategory ? place.category : 'ETC'}
          className={iconSize}
        />
      )}
      {hasDot && (
        <span
          className={cn(
            'absolute rounded-full',
            place.status === 'CLOSED' ? 'bg-gray-500' : 'bg-gray-800',
            selected ? '-top-1 -right-1 size-2.5' : '-top-0.5 -right-0.5 size-1.5',
          )}
        />
      )}
      {showName && (
        <span
          className={cn(
            selected ? 'text-caption' : 'text-caption-2',
            'absolute top-full mt-1 font-bold whitespace-nowrap text-gray-900 [text-shadow:0_0_3px_#fff,0_0_3px_#fff]',
          )}
        >
          {place.name}
        </span>
      )}
    </span>
  )
}
