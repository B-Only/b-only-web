import type { RoomMessage } from '@/features/chat/types'
import { dayjs } from '@/shared/lib/date'
import type { Place } from '@/shared/types'

/** 가짜 메시지. u1 이 나(민지, mocks/handlers.ts)예요 */
type Sender = NonNullable<RoomMessage['sender']>

const member = (id: string, name: string, hasLeft = false): Sender => ({
  id,
  name,
  profileImageUrl: null,
  hasLeft,
})

const me = member('u1', '민지')
const doyun = member('u2', '도윤')
const jiwoo = member('u3', '지우')
const seoyun = member('u4', '서윤')
const leftA = member('u8', '하린', true)
const leftB = member('u9', '준호', true)

const haidilao: Place = {
  placeId: 101,
  name: '하이디라오 홍대점',
  category: 'FOOD',
  categoryName: '음식점',
  dong: '서교동',
  address: '서울특별시 마포구 양화로 176',
  lat: 37.5563,
  lng: 126.9236,
  isClosed: false,
}

let nextId = 1
const base = (sender: Sender | null, daysAgo: number, time: string) => ({
  id: `m${nextId++}`,
  groupId: 'g1',
  sender,
  createdAt: dayjs(
    `${dayjs().subtract(daysAgo, 'day').format('YYYY-MM-DD')}T${time}`,
  ).toISOString(),
})

const text = (sender: Sender, daysAgo: number, time: string, body: string): RoomMessage => ({
  ...base(sender, daysAgo, time),
  type: 'TEXT',
  payload: { text: body },
})
const system = (daysAgo: number, time: string, body: string): RoomMessage => ({
  ...base(null, daysAgo, time),
  type: 'SYSTEM',
  payload: { text: body },
})
const place = (sender: Sender, daysAgo: number, time: string): RoomMessage => ({
  ...base(sender, daysAgo, time),
  type: 'PLACE',
  payload: { place: haidilao },
})
// 색과 비율이 다른 가짜 사진. 크게 보기에서 가로 · 세로 사진을 모두 볼 수 있어요
let photoCount = 0
const fakePhoto = (i: number) => {
  const [width, height] = [
    [600, 600],
    [800, 500],
    [500, 800],
  ][i % 3]
  const n = ++photoCount
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><rect width="100%" height="100%" fill="hsl(${(n * 47) % 360} 55% 70%)"/><text x="50%" y="50%" font-size="120" text-anchor="middle" dominant-baseline="middle" fill="white">${n}</text></svg>`
  return `data:image/svg+xml,${encodeURIComponent(svg)}`
}
const image = (sender: Sender, daysAgo: number, time: string, count: number): RoomMessage => ({
  ...base(sender, daysAgo, time),
  type: 'IMAGE',
  payload: { imageUrls: Array.from({ length: count }, (_, i) => fakePhoto(i)) },
})

const LONG_TEXT =
  '다들 이번 주 토요일에 홍대에서 만나는 거 어때? 하이디라오 홍대점으로 예약해 두려고 하는데, 마라 육수가 별로인 사람은 토마토 육수로 반반 시킬 수 있대. 소스는 땅콩 소스에 고수 조금, 파 듬뿍 넣는 조합을 추천할게. 먹고 나서는 근처 카페 가서 이야기 더 하다가 사진 찍자. 지난번엔 시간이 없어서 못 찍었잖아. 그리고 이번에는 각자 베스트 컷 한 장씩 올리기로 한 거 잊지 말기! 도윤이는 늦게 올 수 있으면 미리 말해 주고, 지우는 학교 끝나고 바로 와도 되니까 같이 가자. 하린이는 예약 시간 맞춰서 먼저 가 있어 줄 수 있을까? 혹시 다른 의견 있으면 편하게 말해 줘. 일정은 내일까지 확정하자.'

const TWELVE_LINES = Array.from({ length: 12 }, (_, i) => `${i + 1}번째 줄`).join('\n')

// 위로 올려 지난 메시지를 불러오는 것 확인용
const history = Array.from({ length: 70 }, (_, i) => {
  const sender = [doyun, doyun, jiwoo, me, seoyun][i % 5]
  const minute = String(i % 60).padStart(2, '0')
  return text(sender, 9 - Math.floor(i / 10), `14:${minute}:00`, `지난 메시지 ${i + 1}`)
})

export const roomMessages: Record<string, RoomMessage[]> = {
  g1: [
    image(seoyun, 9, '13:00:00', 1), // 아주 오래된 사진. 크게 보기에서 왼쪽으로 계속 넘기면 나와요
    ...history,
    text(doyun, 1, '14:55:00', '회의록 여기 올려둠'),
    text(doyun, 1, '14:56:00', '아 링크는 아래에 있어'),
    text(doyun, 1, '14:58:00', 'notion.so/umc11 확인 부탁!'),
    text(jiwoo, 1, '15:05:00', '기획 마감 끝나면 밥 먹자 ㅠㅠ'),
    text(me, 1, '15:06:00', LONG_TEXT),
    text(jiwoo, 1, '15:20:00', `${LONG_TEXT}\n\n${LONG_TEXT}`),
    text(me, 1, '15:30:00', TWELVE_LINES), // 딱 12줄이면 접지 않아요
    place(doyun, 1, '18:00:00'),
    image(jiwoo, 1, '18:30:00', 5),
    text(doyun, 0, '00:01:00', '여기 어때?'),
    text(me, 0, '00:02:00', 'ㅇㅇ 성수 쪽 어때'),
    text(me, 0, '00:03:00', '나는 다 좋아'),
  ],
  g2: [
    text(
      seoyun,
      0,
      '00:10:00',
      '서윤님이 "하이디라오 홍대점"에서 약속을 제안했어요. 되는 날을 골라 주세요.',
    ),
    place(seoyun, 0, '00:10:00'),
  ],
  g3: [place(me, 0, '00:05:00')],
  g5: [image(doyun, 0, '00:05:00', 2)],
  g8: [
    text(leftA, 1, '14:55:00', '회의록 여기 올려둠'),
    text(leftA, 1, '14:58:00', 'notion.so/umc11 확인 부탁!'),
    text(leftB, 1, '15:00:00', '나간 사람 둘이 이어서 보내도 묶음이 나뉘어요'),
    text(jiwoo, 1, '15:05:00', '기획 마감 끝나면 밥 먹자 ㅠㅠ'),
    image(leftA, 1, '15:06:00', 1),
    image(leftA, 1, '15:07:00', 2),
    image(leftA, 1, '15:08:00', 5),
    system(1, '15:10:00', '멤버 한 명이 나갔어요'),
  ],
  g9: [system(0, '00:01:00', '민지님이 들어왔어요')],
}

/** 내가 보낸 메시지를 만들어요. 새로고침하면 처음 상태로 돌아가요 */
const myBase = (groupId: string) => ({
  id: `m${nextId++}`,
  groupId,
  sender: me,
  createdAt: new Date().toISOString(),
})
export const createMyText = (groupId: string, body: string): RoomMessage => ({
  ...myBase(groupId),
  type: 'TEXT',
  payload: { text: body },
})
export const createMyPhotos = (groupId: string, files: File[]): RoomMessage => ({
  ...myBase(groupId),
  type: 'IMAGE',
  payload: { imageUrls: files.map((file) => URL.createObjectURL(file)) },
})

export const newRoomMessages: RoomMessage[] = [
  system(0, '00:01:00', '새 모임이 만들어졌어요\n초대 링크를 보내 친구들을 채팅방에 불러보세요'),
]
