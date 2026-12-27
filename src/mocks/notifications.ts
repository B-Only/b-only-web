import { delay, http } from 'msw'
import type { AppNotification, NotificationTarget } from '@/features/map/types'
import { dayjs, formatDay } from '@/shared/lib/date'
import { formatLikeNotification } from '@/shared/lib/text'
import { groups } from './data/groups'
import { apiUrl, fail, ok } from './utils'

/** 알림 가짜 API (A 담당). 문구는 피그마 1-11 예시예요 */

const MINUTE = 1
const HOUR = 60
const DAY = 24 * HOUR
let nextId = 1

const notification = (
  groupId: string,
  minutesAgo: number,
  title: string,
  detail: string,
  target: NotificationTarget | null,
  isRead = true,
): AppNotification => {
  const { name, imageUrl } = groups.find((g) => g.id === groupId)!
  return {
    notificationId: nextId++,
    group: { groupId, name, imageUrl },
    title,
    subtitle: `${name} · ${detail}`,
    createdAt: dayjs().subtract(minutesAgo, 'minute').toISOString(),
    isRead,
    target,
  }
}
const chat = (groupId: string): NotificationTarget => ({ kind: 'CHAT', groupId })
const moment = (momentId: string): NotificationTarget => ({ kind: 'MOMENT', momentId })

let notifications: AppNotification[] = [
  notification('g4', 5 * MINUTE, '오늘 약속이 있어요 🎉', '리틀포레스트 성수', chat('g4'), false),
  notification(
    'g3',
    10 * MINUTE,
    '민지님이 콕 찔렀어요 👉',
    '소소한 파스타 성수 · 되는 날을 골라 주세요',
    { kind: 'CHAT', groupId: 'g3', pickDates: true },
    false,
  ),
  notification(
    'g6',
    1 * HOUR,
    '베스트 컷을 골라 주세요',
    '성수 스튜디오 · 오늘 밤 11:59 공개',
    chat('g6'),
  ),
  notification(
    'g6',
    1 * DAY,
    '하린님이 댓글을 남겼어요',
    '“이날 사진 다 잘 나왔다 ㅋㅋ”',
    moment('m1'),
  ),
  notification(
    'g1',
    3 * DAY,
    '약속이 취소됐어요',
    `리틀포레스트 성수 · ${formatDay(dayjs().add(4, 'day'))}`,
    null,
    false,
  ),
  notification(
    'g2',
    5 * DAY,
    formatLikeNotification('민지', 2),
    '필름로그 성수 팝업',
    moment('m2'),
  ),
  // 이어서 불러오기를 확인할 수 있게 20개를 넘겨요
  ...Array.from({ length: 20 }, (_, i) =>
    notification('g2', (8 + i) * DAY, '모먼트가 공개됐어요', '하이디라오 홍대점', moment('m3')),
  ),
]

export const notificationHandlers = [
  http.get(apiUrl('/notifications'), async ({ request }) => {
    await delay(500)
    const query = new URL(request.url).searchParams
    const start = Number(query.get('cursor') ?? 0)
    const end = start + Number(query.get('size') ?? 20)
    return ok({
      items: notifications.slice(start, end),
      nextCursor: end < notifications.length ? String(end) : null,
      hasUnread: notifications.some((n) => !n.isRead),
    })
  }),

  http.patch(apiUrl('/notifications/read'), async () => {
    await delay(300)
    notifications = notifications.map((n) => ({ ...n, isRead: true }))
    return ok(null)
  }),

  http.patch(apiUrl('/notifications/:id/read'), async ({ params }) => {
    await delay(300)
    const id = Number(params.id)
    if (!notifications.some((n) => n.notificationId === id))
      return fail('NOTIFICATION4041', '없는 알림이에요', 404)
    notifications = notifications.map((n) => (n.notificationId === id ? { ...n, isRead: true } : n))
    return ok(null)
  }),
]
