import type { Place } from '@/shared/types'
import type {
  PlanRecord,
  MomentRecord,
  PlaceEntry,
  PlaceRecord,
  RecordGroup,
  WishRecord,
} from '../types'
import { comparePlan, compareMoment } from './cards'

export interface ListItem<T extends PlaceRecord> {
  place: Place
  record: T
}

export interface WishGroup {
  group: RecordGroup
  items: ListItem<WishRecord>[]
}

/**
 * 바텀시트 목록 (지도-05, P-목록-01). 모임 필터만 적용해요.
 * - 위시 : 모임별로 묶어요. 모임도 장소도 최근 담은 순
 * - 약속 : 조율 중(최근 제안 순) → 확정(가까운 날짜순)
 * - 모먼트 : 최신순
 */
export function toLists(entries: PlaceEntry[], groupId: number | null) {
  const wishes: ListItem<WishRecord>[] = []
  const plans: ListItem<PlanRecord>[] = []
  const moments: ListItem<MomentRecord>[] = []

  for (const { place, records } of entries) {
    for (const record of records) {
      if (groupId && record.group.groupId !== groupId) continue
      if (record.type === 'WISH') wishes.push({ place, record })
      else if (record.type === 'PLAN') plans.push({ place, record })
      else moments.push({ place, record })
    }
  }

  wishes.sort((a, b) => new Date(b.record.savedAt).getTime() - new Date(a.record.savedAt).getTime())
  plans.sort((a, b) => comparePlan(a.record, b.record))
  moments.sort((a, b) => compareMoment(a.record, b.record))

  // 최근 담은 순으로 훑으면 모임도 저절로 최근 담은 순이 돼요
  const wishGroups = new Map<number, WishGroup>()
  for (const item of wishes) {
    const { group } = item.record
    const found = wishGroups.get(group.groupId)
    if (found) found.items.push(item)
    else wishGroups.set(group.groupId, { group, items: [item] })
  }

  return {
    wishGroups: [...wishGroups.values()],
    plans,
    moments,
    counts: {
      wish: wishes.length,
      plan: plans.length,
      moment: moments.length,
    },
  }
}
