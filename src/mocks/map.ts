import { delay, http } from 'msw'
import type {
  AppointmentRecord,
  MomentRecord,
  PlaceEntry,
  PlaceGroup,
  WishRecord,
} from '@/features/map/types'
import { dayjs } from '@/shared/lib/date'
import type { Place, PlaceCategory } from '@/shared/types'
import { groups } from './data/groups'
import { apiUrl, fail, ok } from './utils'

/**
 * 지도 가짜 API (A 담당)
 * 가게 이름은 피그마 예시이고, 좌표 · 주소 · 날짜는 화면 확인용으로 지어낸 값이에요.
 * 날짜는 오늘 기준으로 만들어서 언제 켜도 D-day 가 보여요.
 */

const day = (offset: number) => dayjs().add(offset, 'day').format('YYYY-MM-DD')
const ago = (hours: number) => dayjs().subtract(hours, 'hour').toISOString()

const CATEGORY_NAME: Record<PlaceCategory, string> = {
  FOOD: '음식점',
  CAFE: '카페',
  CULTURE: '문화시설',
  PLAY: '놀거리',
  ETC: '기타',
}

const place = (
  placeId: number,
  name: string,
  category: PlaceCategory,
  lat: number,
  lng: number,
  address: string,
  isClosed = false,
): Place => ({
  placeId,
  name,
  category,
  categoryName: CATEGORY_NAME[category],
  dong: '성수동2가',
  address: `서울특별시 성동구 ${address}`,
  lat,
  lng,
  isClosed,
})

const groupOf = (id: string) => {
  const { name, imageUrl, memberCount, lastMessageAt } = groups.find((g) => g.id === id)!
  return { groupId: id, name, imageUrl, memberCount, lastMessageAt }
}

let nextId = 100

const wish = (
  groupId: string,
  likeCount: number,
  savedHoursAgo: number,
  isLikedByMe = false,
): WishRecord => ({
  type: 'WISH',
  group: groupOf(groupId),
  wishId: nextId++,
  likeCount,
  isLikedByMe,
  savedBy: { userId: 'u2', name: '하린' },
  savedAt: ago(savedHoursAgo),
})

const appointment = (
  groupId: string,
  dayOffset: number | null,
  respondedCount = 2,
): AppointmentRecord => {
  const group = groupOf(groupId)
  return {
    type: 'APPOINTMENT',
    group,
    appointmentId: `a${nextId++}`,
    status: dayOffset === null ? 'COORDINATING' : 'CONFIRMED',
    proposedAt: ago(20),
    date: dayOffset === null ? null : day(dayOffset),
    respondedCount: dayOffset === null ? respondedCount : group.memberCount,
    memberCount: group.memberCount,
  }
}

const moment = (groupId: string, daysAgo: number, isOpened = true): MomentRecord => {
  const group = groupOf(groupId)
  return {
    type: 'MOMENT',
    group,
    momentId: `m${nextId++}`,
    visitedAt: day(-daysAgo),
    isOpened,
    uploadedCount: isOpened ? group.memberCount : 2,
    memberCount: group.memberCount,
    thumbnailUrl: null,
  }
}

/** 저장한 곳이 있는 장소. 서울시청(첫 위치) 근처에 모아서, 위치를 허용하지 않아도 핀이 보여요 */
const savedAtStart: PlaceEntry[] = [
  {
    place: place(1, '하이디라오 홍대점', 'FOOD', 37.5672, 126.9762, '연무장길 21'),
    records: [wish('g2', 3, 3)],
  },
  {
    // 약속 · 위시 · 모먼트가 모두 있는 곳 → 검은 점, 카드 3장
    place: place(2, '리틀포레스트 성수', 'FOOD', 37.5685, 126.9795, '연무장길 28'),
    records: [
      appointment('g1', 7),
      appointment('g4', 0),
      appointment('g3', null, 2),
      wish('g2', 5, 30, true),
      wish('g5', 3, 26),
      wish('g6', 1, 50),
      moment('g2', 50),
      moment('g2', 98),
      moment('g4', 410),
    ],
  },
  {
    // 조율 중 약속만 있는 곳 → 일반 핀
    place: place(3, '소소한 파스타 성수', 'FOOD', 37.5648, 126.9803, '성수이로 7'),
    records: [appointment('g3', null, 3)],
  },
  {
    place: place(4, '필름로그 성수 팝업', 'CULTURE', 37.5641, 126.9757, '연무장길 33'),
    records: [moment('g2', 33)],
  },
  {
    place: place(5, '오후의 테이블', 'CAFE', 37.5656, 126.9745, '아차산로9길 8'),
    records: [wish('g1', 3, 5), appointment('g2', 14)],
  },
  {
    // 폐업 → 회색 핀, [약속 잡기] 막힘
    place: place(6, '우진해장국', 'FOOD', 37.5692, 126.9769, '성수이로 14', true),
    records: [wish('g2', 4, 60)],
  },
  {
    // 같은 좌표에 여러 곳 → 핀 2개가 나란히, 저장한 곳이 앞
    place: place(7, '성수 소금빵집', 'CAFE', 37.5667, 126.9812, '연무장길 41'),
    records: [wish('g1', 1, 48)],
  },
  {
    place: place(8, '망원 브런치', 'CAFE', 37.5634, 126.9786, '왕십리로 5'),
    records: [wish('g1', 2, 90)],
  },
  {
    place: place(9, '서울숲', 'ETC', 37.5627, 126.9764, '뚝섬로 273'),
    records: [moment('g1', 12, false)],
  },
  {
    // UMC 11th plan 의 네 번째 위시 → 목록에 [더보기]가 나와요 (1-2)
    place: place(10, '서울숲 피크닉', 'ETC', 37.5678, 126.9752, '뚝섬로 300'),
    records: [wish('g1', 3, 100)],
  },
]

/** 저장 안 한 장소 (일반 핀) */
const othersAtStart: Place[] = [
  place(21, '센터커피', 'CAFE', 37.5667, 126.9812, '연무장길 41'), // 7번과 같은 좌표
  place(22, '대림창고', 'CAFE', 37.5661, 126.9771, '성수이로 78'),
  place(23, '어니언 성수', 'CAFE', 37.5665, 126.9786, '아차산로9길 12'),
  place(24, '성수 연방', 'CULTURE', 37.5658, 126.9789, '성수이로14길 14'),
  place(25, '자그마치', 'CAFE', 37.5669, 126.9777, '성수이로 88'),
  place(26, '을지로 노가리', 'FOOD', 37.5659, 126.9776, '연무장길 9'),
  place(27, '성수 감자탕', 'FOOD', 37.5676, 126.9791, '아차산로 99'),
  place(28, '성수 팝업 레이어57', 'PLAY', 37.5651, 126.9768, '연무장길 57'), // 놀거리는 검색으로만 나와요
  place(29, '문 닫은 카페', 'CAFE', 37.5653, 126.9783, '연무장길 3', true), // 저장 안 한 폐업 장소는 안 나와요
]

/** 모든 장소. 위시에 담거나 빼면 records 가 바뀌고, 새로고침하면 처음으로 돌아가요 */
const entries: PlaceEntry[] = [
  ...savedAtStart,
  ...othersAtStart.map((p) => ({ place: p, records: [] })),
]
const isSaved = (entry: PlaceEntry) => entry.records.length > 0
const findEntry = (placeId: unknown) => entries.find((e) => e.place.placeId === Number(placeId))
const notFound = () => fail('PLACE4041', '장소를 찾을 수 없어요', 404)

/** 뺀 위시. 되돌리면 좋아요 수까지 그대로 돌아와요 */
const removedWishes = new Map<string, WishRecord>()

/** 담은 모임 목록을 통째로 받아서 담기 · 빼기를 맞춰요 */
const saveWishes = (entry: PlaceEntry, groupIds: string[]) => {
  const key = (groupId: string) => `${entry.place.placeId}-${groupId}`
  const wishes = entry.records.filter((r) => r.type === 'WISH')
  const added = groupIds.filter((id) => !wishes.some((w) => w.group.groupId === id))
  const removed = wishes.filter((w) => !groupIds.includes(w.group.groupId))

  for (const w of removed) removedWishes.set(key(w.group.groupId), w)
  entry.records = [
    ...entry.records.filter((r) => !removed.some((w) => w === r)),
    ...added.map((id) => {
      const before = removedWishes.get(key(id))
      // 처음 담으면 좋아요 1개 (피그마 1-1-8-4 '4명 중 1명이 좋아해요')
      return before ?? { ...wish(id, 1, 0, true), savedBy: { userId: 'u1', name: '민지' } }
    }),
  ]
  return entry.records
}

const setLike = (wishId: number, isLikedByMe: boolean) => {
  const record = entries
    .flatMap((entry) => entry.records)
    .find((r): r is WishRecord => r.type === 'WISH' && r.wishId === wishId)
  if (!record) return fail('WISH4041', '위시를 찾을 수 없어요', 404)
  if (record.isLikedByMe !== isLikedByMe) {
    record.isLikedByMe = isLikedByMe
    record.likeCount += isLikedByMe ? 1 : -1
  }
  return ok({ likeCount: record.likeCount, isLikedByMe })
}

export const mapHandlers = [
  // ① 저장한 장소 목록 (핀 + 바텀시트)
  http.get(apiUrl('/places/saved'), async () => {
    await delay(500)
    return ok(entries.filter(isSaved))
  }),

  // ② 화면 안 일반 장소
  http.get(apiUrl('/places'), async ({ request }) => {
    await delay(300)
    const query = new URL(request.url).searchParams
    const num = (key: string) => Number(query.get(key))
    return ok(
      entries
        .filter((e) => !isSaved(e) && !e.place.isClosed)
        .map((e) => e.place)
        .filter((p) => ['FOOD', 'CAFE', 'CULTURE'].includes(p.category))
        .filter(
          (p) =>
            p.lat >= num('swLat') &&
            p.lat <= num('neLat') &&
            p.lng >= num('swLng') &&
            p.lng <= num('neLng'),
        ),
    )
  }),

  // ④ 장소 검색. 띄어 쓴 단어가 이름 · 업종 · 주소에 모두 있으면 나와요. 가까운 순
  http.get(apiUrl('/places/search'), async ({ request }) => {
    await delay(500)
    const query = new URL(request.url).searchParams
    const words = (query.get('query') ?? '').split(/\s+/).filter(Boolean)
    const distance = ({ lat, lng }: Place) =>
      Math.hypot(lat - Number(query.get('lat')), lng - Number(query.get('lng')))
    const found = entries
      .filter((e) => isSaved(e) || !e.place.isClosed)
      .filter(({ place: p }) => {
        const text = [p.name, p.categoryName, p.dong, p.address].join(' ')
        return words.length > 0 && words.every((word) => text.includes(word))
      })
      .sort((a, b) => distance(a.place) - distance(b.place))
    return ok({
      totalCount: found.length,
      saved: found.filter(isSaved),
      others: found.filter((e) => !isSaved(e)).map((e) => e.place),
    })
  }),

  // ③ 장소 상세 (카드를 열 때마다 새로 불러와요)
  http.get(apiUrl('/places/:placeId'), async ({ params }) => {
    await delay(400)
    const entry = findEntry(params.placeId)
    return entry ? ok(entry) : notFound()
  }),

  // ⑤ 위시에 저장 · 빼기
  http.put(apiUrl('/places/:placeId/wishes'), async ({ params, request }) => {
    const { groupIds } = (await request.json()) as { groupIds: string[] }
    await delay(700)
    const entry = findEntry(params.placeId)
    return entry ? ok(saveWishes(entry, groupIds)) : notFound()
  }),

  // ⑥ 담을 모임 고르기
  http.get(apiUrl('/places/:placeId/groups'), async ({ params }) => {
    await delay(400)
    const entry = findEntry(params.placeId)
    if (!entry) return notFound()
    return ok(
      groups.map((g): PlaceGroup => {
        const { groupId, name, imageUrl, lastMessageAt } = groupOf(g.id)
        const has = (type: string) =>
          entry.records.some((r) => r.type === type && r.group.groupId === g.id)
        return {
          groupId,
          name,
          imageUrl,
          lastMessageAt,
          hasWish: has('WISH'),
          hasAppointmentHere: has('APPOINTMENT'),
          hasVisited: has('MOMENT'),
        }
      }),
    )
  }),

  // ⑨ 채팅방에 장소 공유. TODO(B): 채팅 가짜 API 가 생기면 메시지 목록에도 넣어 주세요
  http.post(apiUrl('/groups/:groupId/messages'), async ({ params }) => {
    await delay(800)
    const group = groups.find((g) => g.id === params.groupId)
    if (!group) return fail('GROUP4041', '모임을 찾을 수 없어요', 404)
    group.lastMessageAt = dayjs().toISOString()
    return ok(null)
  }),

  // ⑦ 위시 좋아요
  http.post(apiUrl('/wishes/:wishId/likes'), async ({ params }) => {
    await delay(300)
    return setLike(Number(params.wishId), true)
  }),
  http.delete(apiUrl('/wishes/:wishId/likes'), async ({ params }) => {
    await delay(300)
    return setLike(Number(params.wishId), false)
  }),
]
