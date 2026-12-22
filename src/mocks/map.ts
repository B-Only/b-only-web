import { delay, http } from 'msw'
import type { AppointmentRecord, MomentRecord, PlaceEntry, WishRecord } from '@/features/map/types'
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
  const index = groups.findIndex((g) => g.id === id)
  const { name, imageUrl, memberCount } = groups[index]
  return { groupId: id, name, imageUrl, memberCount, lastMessageAt: ago(index * 5 + 1) }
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

/** 저장한 장소. 서울시청(첫 위치) 근처에 모아서, 위치를 허용하지 않아도 핀이 보여요 */
const saved: PlaceEntry[] = [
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
      wish('g1', 3, 26),
      wish('g3', 1, 50),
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
]

/** 저장 안 한 장소 (일반 핀) */
const others: Place[] = [
  place(21, '센터커피', 'CAFE', 37.5667, 126.9812, '연무장길 41'), // 7번과 같은 좌표
  place(22, '대림창고', 'CAFE', 37.5661, 126.9771, '성수이로 78'),
  place(23, '어니언 성수', 'CAFE', 37.5665, 126.9786, '아차산로9길 12'),
  place(24, '성수 연방', 'CULTURE', 37.5658, 126.9789, '성수이로14길 14'),
  place(25, '자그마치', 'CAFE', 37.5669, 126.9777, '성수이로 88'),
  place(26, '을지로 노가리', 'FOOD', 37.5659, 126.9776, '연무장길 9'),
]

const findEntry = (placeId: number): PlaceEntry | undefined => {
  const other = others.find((p) => p.placeId === placeId)
  return (
    saved.find((entry) => entry.place.placeId === placeId) ??
    (other && { place: other, records: [] })
  )
}

const setLike = (wishId: number, isLikedByMe: boolean) => {
  const record = saved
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
    return ok(saved)
  }),

  // ② 화면 안 일반 장소
  http.get(apiUrl('/places'), async ({ request }) => {
    await delay(300)
    const query = new URL(request.url).searchParams
    const num = (key: string) => Number(query.get(key))
    return ok(
      others.filter(
        (p) =>
          p.lat >= num('swLat') &&
          p.lat <= num('neLat') &&
          p.lng >= num('swLng') &&
          p.lng <= num('neLng'),
      ),
    )
  }),

  // ③ 장소 상세 (카드를 열 때마다 새로 불러와요)
  http.get(apiUrl('/places/:placeId'), async ({ params }) => {
    await delay(400)
    const entry = findEntry(Number(params.placeId))
    return entry ? ok(entry) : fail('PLACE4041', '장소를 찾을 수 없어요', 404)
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
