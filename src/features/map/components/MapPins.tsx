import { memo } from 'react'
import { cn } from '@/shared/lib/cn'
import type { PlaceCardType } from '@/shared/types'
import { PIN_PRIORITY, type Pin, type PinSpot } from '../lib/pins'
import { PinIcon } from './icons'
import { MapMarker } from './MapView'

/**
 * 지도 핀 (지도-01 · 03)
 * 크기는 확대 정도와 상관없이 20px, 선택하면 32px 이고 이름이 보여요.
 */
export const MapPins = memo(function MapPins({
  spots,
  selected,
  onSelect,
}: {
  spots: PinSpot[]
  /** 열린 카드의 장소. 그 핀이 커져요 */
  selected: { spotKey: string; placeId: number } | null
  onSelect: (spot: PinSpot) => void
}) {
  return spots.map((spot) => {
    const isSelected = selected?.spotKey === spot.key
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
              selected={isSelected && selected.placeId === pin.place.placeId}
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
  appointment: 'bg-pin-appointment text-gray-900',
  moment: 'bg-pin-moment text-gray-900',
  none: 'bg-gray-100 text-gray-600',
}

function PinShape({
  pin: { place, kind, hasDot },
  selected,
  className,
}: {
  pin: Pin
  selected: boolean
  className?: string
}) {
  const color = place.isClosed
    ? 'bg-gray-300 text-gray-500' // 폐업 (P-지도-08)
    : selected && kind === 'none'
      ? 'bg-gray-800 text-white'
      : PIN_COLOR[kind]
  return (
    <span
      className={cn(
        'shadow-float relative flex shrink-0 items-center justify-center rounded-full border-white',
        selected ? 'z-20 size-8 border-2' : 'size-5 border',
        color,
        className,
      )}
    >
      <PinIcon kind={kind} category={place.category} className={selected ? 'size-4.5' : 'size-3'} />
      {hasDot && (
        <span
          className={cn(
            'absolute rounded-full bg-gray-900',
            selected ? '-top-0.5 -right-0.5 size-2' : '-top-0.5 -right-0.5 size-1.5',
          )}
        />
      )}
      {selected && (
        <span className="text-caption-2 absolute top-full mt-1 font-semibold whitespace-nowrap text-gray-900 [text-shadow:0_0_3px_#fff,0_0_3px_#fff]">
          {place.name}
        </span>
      )}
    </span>
  )
}
