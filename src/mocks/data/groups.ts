import { dayjs } from '@/shared/lib/date'
import type { Group } from '@/shared/types'

const hoursAgo = (hours: number) => dayjs().subtract(hours, 'hour').toISOString()

/** 가짜 모임. 이름은 피그마 MVP 와이어프레임 예시와 같아요 */
export const groups: Group[] = [
  { groupId: 1, name: 'UMC 11th plan', imageUrl: null, memberCount: 4, lastMessageAt: hoursAgo(1) },
  { groupId: 2, name: '컴공24', imageUrl: null, memberCount: 5, lastMessageAt: hoursAgo(6) },
  { groupId: 3, name: '204', imageUrl: null, memberCount: 4, lastMessageAt: hoursAgo(11) },
  {
    groupId: 4,
    name: '고등학교 친구들',
    imageUrl: null,
    memberCount: 6,
    lastMessageAt: hoursAgo(16),
  },
  { groupId: 5, name: '동아리', imageUrl: null, memberCount: 7, lastMessageAt: hoursAgo(21) },
  { groupId: 6, name: '알바 동기', imageUrl: null, memberCount: 3, lastMessageAt: hoursAgo(26) },
]
