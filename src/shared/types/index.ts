/**
 * 여러 파트가 같이 쓰는 타입이에요. 한 곳에만 둬요.
 * 지금은 기능명세서 기준 초안이에요. 백엔드 API 명세가 나오면 필드 이름을 맞춰 고쳐요.
 */

export interface User {
  id: string
  name: string // 1~10자 (가입-04)
  statusMessage?: string // 30자
  profileImageUrl: string | null
  isWithdrawn?: boolean // 탈퇴한 사람은 "(알 수 없음)" (공통-03)
}

export interface Group {
  id: string // 모임 = 채팅방
  name: string // 1~20자 (모임-01)
  imageUrl: string | null
  memberCount: number
  lastMessageAt: string // 최근 대화 순 정렬에 써요
}

/** 장소 카드 종류 (지도-04) */
export type PlaceCardType = 'wish' | 'appointment' | 'moment' | 'none'

/**
 * 장소 업종 (P-지도-02 · 03)
 * FOOD 음식점 · CAFE 카페 · CULTURE 문화시설 → 장소 칩 필터와 일반 핀
 * PLAY 놀거리 · ETC 기타 → 검색으로만 찾고, 저장했으면 장소 필터를 끈 상태에서만 보임
 */
export type PlaceCategory = 'FOOD' | 'CAFE' | 'CULTURE' | 'PLAY' | 'ETC'

/**
 * 장소. 백엔드에 제안한 모양이에요 (확정 전).
 * 데이터 출처(소상공인 상가정보 → 우리 DB)가 백엔드와 확정되면 맞춰 고쳐요.
 */
export interface Place {
  placeId: number // 우리 DB의 장소 ID
  name: string
  category: PlaceCategory
  categoryName: string // 예: 중식, 카페
  dong: string // 동 이름. 채팅 장소 카드 '음식점 · 서교동'
  address: string // 도로명 주소. 화면에는 formatShortAddress 로 '성동구 연무장길 41'
  lat: number
  lng: number
  isClosed: boolean // 폐업 → 회색 핀 + "폐업한 장소예요" (P-지도-08)
}

/**
 * 약속 상태. JS 의 Promise 와 헷갈리지 않게 Appointment 라고 불러요.
 * 지도 카드(A)와 채팅 상단 카드(B)가 같은 타입을 써야 해요.
 */
export type AppointmentStatus =
  | 'coordinating' // 날짜 정하는 중
  | 'confirmed' // 확정
  | 'noOverlap' // 겹치는 날 없음 (이틀 뒤 자동 취소)
  | 'cancelled'
  | 'collectingMoments' // 베스트 컷 모으는 중
  | 'done'

export interface Appointment {
  id: string
  groupId: string
  placeId: string
  proposerId: string
  status: AppointmentStatus
  rangeStart: string // YYYY-MM-DD, 그날부터 2주
  confirmedDate: string | null
  respondedCount: number
  memberCount: number
}

/** 채팅 메시지 종류. 장소 공유(A), 모먼트 공유(C)도 채팅(B)이 그려요. */
export type ChatMessage =
  | ChatMessageBase<'TEXT', { text: string }>
  | ChatMessageBase<'IMAGE', { imageUrls: string[] }>
  | ChatMessageBase<'PLACE', { place: Place; cardType: Uppercase<PlaceCardType> }> // 누르면 useOpenSharedPlace (features/map)
  | ChatMessageBase<'MOMENT', { momentId: string; imageUrl: string }>
  | ChatMessageBase<'SYSTEM', { text: string }>

interface ChatMessageBase<T extends string, P> {
  type: T
  id: string
  groupId: string
  sender: Pick<User, 'id' | 'name' | 'profileImageUrl'> | null // SYSTEM 은 null
  createdAt: string // ISO, 한국 시간 포함
  payload: P
}
