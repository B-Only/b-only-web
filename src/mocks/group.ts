import { delay, http } from 'msw'
import type { CreatedGroup } from '@/features/group/api/createGroup'
import type { Invitation } from '@/features/group/api/invitation'
import { apiUrl, fail, ok } from '@/mocks/utils'

/** true: 모임 만들기 실패 확인용 */
const IS_CREATE_FAIL = false

/** true: 모임 참여 실패 확인용 */
const IS_JOIN_FAIL = false

/** 확인용 초대 코드. 나머지는 없는 코드 */
const invitations: Record<string, Invitation> = {
  '7KQ2XD': { groupId: 100, name: 'UMC 11기', imageUrl: null, memberCount: 4, isMember: false },
  '3MPL8A': { groupId: 1, name: '204호 모임', imageUrl: null, memberCount: 4, isMember: true },
}

/** 서버 오류 확인용 코드 */
const ERROR_CODE = 'SERVER'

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

  http.get(apiUrl('/groups/invitations/:code'), async ({ params }) => {
    await delay(800)
    if (params.code === ERROR_CODE) return fail('MOCK500', '초대 조회 실패', 500)
    const invitation = invitations[String(params.code)]
    return invitation ? ok(invitation) : fail('MOCK404', '없는 초대 코드', 404)
  }),

  http.post(apiUrl('/groups/invitations/:code/join'), async ({ params }) => {
    await delay(800)
    if (IS_JOIN_FAIL) return fail('MOCK500', '모임 참여 실패', 500)
    const invitation = invitations[String(params.code)]
    if (!invitation) return fail('MOCK404', '없는 초대 코드', 404)
    return ok({ groupId: invitation.groupId, alreadyMember: invitation.isMember })
  }),
]
