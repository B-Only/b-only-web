import { dayjs } from '@/shared/lib/date'
import type { Place, PlaceCardType } from '@/shared/types'
import type { MapFilter } from '../store'
import type { PlaceCard, PlaceEntry } from '../types'
import { visibleCards } from './cards'

export interface Pin {
  place: Place
  /** 핀 모양. none = 일반 핀 */
  kind: PlaceCardType
  /** today = 오늘 만나는 약속(하늘색), locked = 공개 전 모먼트(자물쇠) */
  variant?: 'today' | 'locked'
  /** 카드가 2장 이상이면 오른쪽 위 검은 점 (지도-03) */
  hasDot: boolean
}

/** 같은 좌표에 모인 핀. 핀은 최대 2개만 나란히 보여주고, 카드는 placeIds 전부를 넘겨 봐요 */
export interface PinSpot {
  key: string
  lat: number
  lng: number
  pins: Pin[]
  placeIds: number[]
}

const MAX_PINS_AT_SPOT = 2 // P-지도-05

/** 겹칠 때 위에 오는 순서 : 약속 > 위시 > 모먼트 > 일반 */
export const PIN_PRIORITY: Record<PlaceCardType, number> = {
  appointment: 3,
  wish: 2,
  moment: 1,
  none: 0,
}

export const spotKey = ({ lat, lng }: Pick<Place, 'lat' | 'lng'>) => `${lat},${lng}`

/** 카드가 핀에서 갖는 모양. 날짜가 안 정해진(조율 중) 약속은 일반 핀이에요 (P-지도-03) */
const pinKindOf = (card: PlaceCard): PlaceCardType =>
  card.type === 'appointment' && !card.rows.some((row) => row.status === 'CONFIRMED')
    ? 'none'
    : card.type

/** 여러 모임이면 약속은 하나라도 오늘일 때, 모먼트는 전부 공개 전일 때만 */
const pinVariantOf = (cards: PlaceCard[], kind: PlaceCardType): Pin['variant'] => {
  const card = cards.find((c) => c.type === kind)
  if (card?.type === 'appointment') {
    const today = dayjs().format('YYYY-MM-DD')
    return card.rows.some((r) => r.status === 'CONFIRMED' && r.date === today) ? 'today' : undefined
  }
  if (card?.type === 'moment') return card.rows.some((r) => r.isOpened) ? undefined : 'locked'
}

export function toPin(entry: PlaceEntry, filter: MapFilter): Pin | null {
  const cards = visibleCards(entry, filter)
  if (!cards.length) return null
  const kind = cards
    .map(pinKindOf)
    .reduce((top, next) => (PIN_PRIORITY[next] > PIN_PRIORITY[top] ? next : top))
  return {
    place: entry.place,
    kind,
    variant: pinVariantOf(cards, kind),
    hasDot: cards.length > 1,
  }
}

/** 장소 목록 → 지도에 찍을 핀. 저장한 곳을 앞에, 일반 장소를 뒤에 넣어 주세요 */
export function toPinSpots(entries: PlaceEntry[], filter: MapFilter): PinSpot[] {
  const spots = new Map<string, { pin: Pin; saved: boolean }[]>()
  for (const entry of entries) {
    const pin = toPin(entry, filter)
    if (!pin) continue
    const key = spotKey(entry.place)
    spots.set(key, [...(spots.get(key) ?? []), { pin, saved: entry.records.length > 0 }])
  }

  return [...spots].map(([key, items]) => {
    const pins = items
      .sort(
        (a, b) =>
          Number(b.saved) - Number(a.saved) || PIN_PRIORITY[b.pin.kind] - PIN_PRIORITY[a.pin.kind],
      )
      .map((item) => item.pin)
    const { lat, lng } = pins[0].place
    return {
      key,
      lat,
      lng,
      pins: pins.slice(0, MAX_PINS_AT_SPOT),
      placeIds: pins.map((pin) => pin.place.placeId),
    }
  })
}
