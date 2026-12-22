import { dayjs, startOfThisWeek } from '@/shared/lib/date'
import { newest } from './cards'
import type { AppNotification } from '../types'

/** 오늘 · 이번 주 · 이전으로 나누고 그 안은 최신순 (P-목록-03). 빈 묶음은 빼요 */
export function groupNotifications(items: AppNotification[], now: Date = new Date()) {
  const today = dayjs(now).startOf('day')
  const week = startOfThisWeek(now)
  const sections = [
    { title: '오늘', items: [] as AppNotification[] },
    { title: '이번 주', items: [] as AppNotification[] },
    { title: '이전', items: [] as AppNotification[] },
  ]
  for (const item of [...items].sort((a, b) => newest(a.createdAt, b.createdAt))) {
    const date = dayjs(item.createdAt)
    sections[!date.isBefore(today) ? 0 : !date.isBefore(week) ? 1 : 2].items.push(item)
  }
  return sections.filter((section) => section.items.length > 0)
}
