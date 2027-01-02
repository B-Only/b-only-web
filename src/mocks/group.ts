import { delay, http } from 'msw'
import type { CreatedGroup } from '@/features/group/api/createGroup'
import { apiUrl, fail, ok } from '@/mocks/utils'

/** true: 모임 만들기 실패 확인용 */
const IS_CREATE_FAIL = false

export const groupHandlers = [
  http.post(apiUrl('/groups'), async ({ request }) => {
    const { name } = (await request.json()) as { name: string }
    await delay(800)
    if (IS_CREATE_FAIL) return fail('MOCK500', '모임 생성 실패', 500)
    const group: CreatedGroup = {
      groupId: 100,
      name,
      imageUrl: null,
      inviteCode: '7KQ2XD',
      inviteLink: 'https://bonly.app/i/7KQ2XD',
    }
    return ok(group)
  }),
]
