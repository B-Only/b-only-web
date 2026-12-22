import type { PlaceCardType } from '@/shared/types'
import type { MapFilter } from '../store'
import type {
  AppointmentRecord,
  MomentRecord,
  PlaceCard,
  PlaceEntry,
  PlaceRecord,
  WishRecord,
} from '../types'

/** 최신이 먼저 */
export const newest = (a: string, b: string) => new Date(b).getTime() - new Date(a).getTime()

// ── 줄 순서 (P-카드-03) ─────────────────────────────────────────

/** 위시 줄 : 좋아요 많은 순 → 같으면 최근 대화 순 */
export const compareWish = (a: WishRecord, b: WishRecord) =>
  b.likeCount - a.likeCount || newest(a.group.lastMessageAt, b.group.lastMessageAt)

/** 약속 줄 : 조율 중 먼저(최근 제안 순) → 확정(가까운 날짜순) */
export const compareAppointment = (a: AppointmentRecord, b: AppointmentRecord) => {
  if (a.status !== b.status) return a.status === 'COORDINATING' ? -1 : 1
  if (a.status === 'COORDINATING') return newest(a.proposedAt, b.proposedAt)
  return (a.date ?? '').localeCompare(b.date ?? '')
}

/** 모먼트 줄 : 최신순 */
export const compareMoment = (a: MomentRecord, b: MomentRecord) => newest(a.visitedAt, b.visitedAt)

// ── 카드 만들기 ────────────────────────────────────────────────

/** 장소 하나의 카드들. 순서는 약속 → 위시 → 모먼트, 저장 안 한 곳은 기본 카드 1장 (P-카드-02) */
export function cardsOf({ place, records }: PlaceEntry): PlaceCard[] {
  const pick = <T extends PlaceRecord['type']>(type: T) =>
    records.filter((r): r is Extract<PlaceRecord, { type: T }> => r.type === type)

  const appointments = pick('APPOINTMENT').sort(compareAppointment)
  const wishes = pick('WISH').sort(compareWish)
  const moments = pick('MOMENT').sort(compareMoment)

  const cards: PlaceCard[] = []
  if (appointments.length) cards.push({ type: 'appointment', place, rows: appointments })
  if (wishes.length) cards.push({ type: 'wish', place, rows: wishes })
  if (moments.length) cards.push({ type: 'moment', place, rows: moments })
  return cards.length ? cards : [{ type: 'none', place, rows: [] }]
}

/**
 * 필터에 맞는 카드만 남겨요 (P-지도-02 · 04). 세 필터는 모두 맞아야 해요.
 * - 장소 필터 : 업종이 다르면 그 장소 전체를 숨겨요
 * - 종류 필터 : 그 종류 카드만. 저장 안 한 곳은 숨겨요
 * - 모임 필터 : 그 모임이 저장한 종류의 카드만. 카드 안 다른 모임 줄은 그대로 남고, 저장 안 한 곳에는 적용하지 않아요
 */
export function visibleCards(entry: PlaceEntry, filter: MapFilter): PlaceCard[] {
  if (filter.place && entry.place.category !== filter.place) return []
  return cardsOf(entry).filter((card) => {
    if (filter.kind !== 'all' && card.type !== filter.kind) return false
    if (card.type === 'none' || !filter.groupId) return true
    return card.rows.some((row) => row.group.groupId === filter.groupId)
  })
}

const CARD_ORDER: Record<PlaceCardType, number> = { appointment: 0, wish: 1, moment: 2, none: 3 }

/** 같은 좌표에 있는 장소들의 카드를 한 줄로 : 저장한 곳(약속 → 위시 → 모먼트) 먼저, 저장 안 한 곳은 뒤 */
export const cardsAtSpot = (entries: PlaceEntry[], filter: MapFilter): PlaceCard[] =>
  entries
    .flatMap((entry) => visibleCards(entry, filter))
    .sort((a, b) => CARD_ORDER[a.type] - CARD_ORDER[b.type])
