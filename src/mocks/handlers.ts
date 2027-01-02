import { delay, http } from 'msw'
import type { Group, User } from '@/shared/types'
import { authHandlers } from '@/mocks/auth'
import { groupHandlers } from '@/mocks/group'
import { apiUrl, ok } from './utils'

/**
 * 가짜 API 목록이에요. 백엔드 API 가 나오기 전까지 이걸로 화면을 만들어요.
 * 파트별로 파일을 나눠 (mocks/map.ts, mocks/chat.ts ...) 여기에 모아 주세요.
 * 실제 API 가 나오면 .env.local 에서 VITE_USE_MOCK=false 로 끄면 돼요.
 */

const me: User = { id: 'u1', name: '민지', profileImageUrl: null }

const groups: Group[] = [
  { id: 'g1', name: '204호 모임', imageUrl: null, memberCount: 4 },
  { id: 'g2', name: '고등학교 친구들', imageUrl: null, memberCount: 6 },
]

export const handlers = [
  ...authHandlers,
  ...groupHandlers,

  http.get(apiUrl('/me'), async () => {
    await delay(400)
    return ok(me)
  }),

  http.get(apiUrl('/groups'), async () => {
    await delay(600)
    return ok(groups)
  }),
]
