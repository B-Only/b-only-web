import { delay, http, HttpResponse } from 'msw'
import type { ChatRoom, LastMessage, RoomMessage } from '@/features/chat/types'
import { dayjs } from '@/shared/lib/date'
import { createMyPhotos, createMyText, newRoomMessages, roomMessages } from './chatMessages'
import { apiUrl, fail, ok } from './utils'

const hoursAgo = (hours: number) => dayjs().subtract(hours, 'hour').toISOString()

/** 가짜 채팅방. 앞의 6개는 피그마 2-1 예시, 뒤의 3개는 다른 미리보기 모양 확인용이에요 */
const chatRooms: ChatRoom[] = [
  {
    groupId: 'g1',
    name: 'UMC 11th plan',
    imageUrl: null,
    memberCount: 4,
    unreadCount: 4,
    lastMessage: { type: 'TEXT', text: 'ㅇㅇ 성수 쪽 어때' },
    lastMessageAt: hoursAgo(1),
  },
  {
    groupId: 'g2',
    name: '컴공24',
    imageUrl: null,
    memberCount: 4,
    unreadCount: 5,
    lastMessage: {
      type: 'SYSTEM',
      systemType: 'OTHER',
      text: '서윤님이 "하이디라오 홍대점"에서 약속을 제안했어요. 되는 날을 골라 주세요.',
    },
    lastMessageAt: hoursAgo(6),
  },
  {
    groupId: 'g3',
    name: '204',
    imageUrl: null,
    memberCount: 4,
    unreadCount: 4,
    lastMessage: {
      type: 'SYSTEM',
      systemType: 'OTHER',
      text: '민지님이 "소소한 파스타 성수"에서 약속을 제안했어요. 되는 날을 골라 주세요.',
    },
    lastMessageAt: hoursAgo(11),
  },
  {
    groupId: 'g4',
    name: '고등학교 친구들',
    imageUrl: null,
    memberCount: 5,
    unreadCount: 5,
    lastMessage: { type: 'TEXT', text: '나 10분 정도 늦을 듯 ㅠ' },
    lastMessageAt: hoursAgo(16),
  },
  {
    groupId: 'g5',
    name: '동아리',
    imageUrl: null,
    memberCount: 7,
    unreadCount: 7,
    lastMessage: { type: 'IMAGE', imageCount: 2 },
    lastMessageAt: hoursAgo(21),
  },
  {
    groupId: 'g6',
    name: '알바 동기',
    imageUrl: null,
    memberCount: 6,
    unreadCount: 3,
    lastMessage: { type: 'TEXT', text: '내일 2시 성수 스튜디오!' },
    lastMessageAt: hoursAgo(26),
  },
  {
    groupId: 'g7',
    name: '이름이 스무 글자인 모임은 이렇게 보여요', // 긴 이름
    imageUrl: null,
    memberCount: 12,
    unreadCount: 128,
    lastMessage: { type: 'PLACE', placeName: '하이디라오 홍대점' },
    lastMessageAt: hoursAgo(30),
  },
  {
    groupId: 'g8',
    name: '멤버가 나간 방',
    imageUrl: null,
    memberCount: 3,
    unreadCount: 12, // 두 자리 배지 확인용
    lastMessage: { type: 'SYSTEM', systemType: 'OTHER', text: '멤버 한 명이 나갔어요' },
    lastMessageAt: hoursAgo(50),
  },
  {
    groupId: 'g9',
    name: '방금 들어간 방',
    imageUrl: null,
    memberCount: 5,
    unreadCount: 0,
    lastMessage: { type: 'SYSTEM', systemType: 'JOIN', text: '민지님이 들어왔어요' },
    lastMessageAt: hoursAgo(0),
  },
]

const PAGE_SIZE = 30 // 임시 값. 몇 개씩 줄지는 백엔드가 정해요
const roomScenario = () => new URLSearchParams(window.location.search).get('mock')
const failedOnce = new Set<string>() // send-error 에서 이미 한 번 실패한 메시지
let hasBeenRemoved = false
const notMember = () => fail('GROUP4031', '이 모임의 멤버가 아니에요', 403)

/** 보내기 실패 상황이면 실패 응답, 아니면 null. key 는 같은 메시지인지 구분하는 값이에요 */
const sendFailure = (key: string) => {
  const scenario = roomScenario()
  if (scenario === 'send-left') {
    hasBeenRemoved = true
    return notMember()
  }
  if (scenario === 'send-offline') return HttpResponse.error()
  if (scenario === 'send-error' && !failedOnce.has(key)) {
    failedOnce.add(key)
    return fail('COMMON500', '서버 오류', 500)
  }
  return null
}

/** 보낸 메시지를 채팅방과 채팅 목록 미리보기에 저장 */
const saveMessage = (message: RoomMessage, lastMessage: LastMessage) => {
  const { groupId, createdAt } = message
  if (roomScenario() === 'new') newRoomMessages.push(message)
  else (roomMessages[groupId] ??= []).push(message)

  const room = chatRooms.find((r) => r.groupId === groupId)
  if (room) Object.assign(room, { lastMessage, lastMessageAt: createdAt })
  return ok(message)
}

export const chatHandlers = [
  // TODO(API): 명세 나오면 확인
  // 상태별 화면 보기: /chats?mock=empty (모임 없음) · error (실패) · slow (불러오는 중)
  http.get(apiUrl('/chat-rooms'), async () => {
    const scenario = new URLSearchParams(window.location.search).get('mock')
    await delay(scenario === 'slow' ? 5000 : 600)
    if (scenario === 'error') return fail('COMMON500', '서버 오류', 500)
    return ok(scenario === 'empty' ? [] : chatRooms)
  }),

  // 채팅방 (채팅-02). 상태별 화면 보기: /chats/g1?mock=error (실패) · slow (불러오는 중)
  //   · old-error (지난 메시지만 실패) · left (내가 빠진 방) · new (새로 만든 모임)
  //   · send-error (첫 전송은 실패, 다시 보내면 성공) · send-offline (인터넷 끊김)
  //   · send-left (보내는 사이 내가 빠짐)
  http.get(apiUrl('/groups/:groupId'), async ({ params }) => {
    await delay(300)
    const room = chatRooms.find((r) => r.groupId === params.groupId)
    if (!room || roomScenario() === 'left' || hasBeenRemoved) return notMember()
    const { groupId: id, name, imageUrl, memberCount } = room
    return ok({ id, name, imageUrl, memberCount })
  }),

  http.get(apiUrl('/groups/:groupId/messages'), async ({ params, request }) => {
    const scenario = roomScenario()
    const cursor = new URL(request.url).searchParams.get('cursor')
    await delay(scenario === 'slow' ? 5000 : 600)
    if (scenario === 'left') return notMember()
    if (scenario === 'error' || (scenario === 'old-error' && cursor)) {
      return fail('COMMON500', '서버 오류', 500)
    }

    const all = scenario === 'new' ? newRoomMessages : (roomMessages[String(params.groupId)] ?? [])
    const end = cursor ? all.findIndex((m) => m.id === cursor) : all.length
    const start = Math.max(0, end - PAGE_SIZE)
    return ok({ messages: all.slice(start, end), nextCursor: start > 0 ? all[start].id : null })
  }),

  // 메시지 보내기. 글(TEXT)만 처리하고, 장소 공유(PLACE)는 지도 쪽 가짜 API(mocks/map.ts)로 넘어가요
  http.post(apiUrl('/groups/:groupId/messages'), async ({ params, request }) => {
    const body = (await request.clone().json()) as { type: string; payload: { text: string } }
    if (body.type !== 'TEXT') return undefined
    const { text } = body.payload
    await delay(800)
    return (
      sendFailure(text) ??
      saveMessage(createMyText(String(params.groupId), text), { type: 'TEXT', text })
    )
  }),

  http.post(apiUrl('/groups/:groupId/messages/images'), async ({ params, request }) => {
    const files = (await request.formData()).getAll('images') as File[]
    await delay(1200)
    return (
      sendFailure(files.map((file) => file.name).join()) ??
      saveMessage(createMyPhotos(String(params.groupId), files), {
        type: 'IMAGE',
        imageCount: files.length,
      })
    )
  }),
]
