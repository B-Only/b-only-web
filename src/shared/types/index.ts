/**
 * 여러 파트가 같이 쓰는 타입이에요. 한 곳에만 둬요.
 * 이름과 상태 값은 노션 'Be ↔ Fe 전달 사항'에 맞췄어요. 나머지는 초안이라 백엔드 API 명세가 나오면 고쳐요.
 * 상태 값은 영어 대문자 + 밑줄, ID 는 숫자이고 이름은 대상 + Id 예요 (userId, planId).
 */

export interface User {
  userId: number
  name: string // 1~10자 (가입-04)
  statusMessage?: string // 30자
  profileImageUrl: string | null
  isWithdrawn?: boolean // 탈퇴한 사람은 "(알 수 없음)" (공통-03)
}

export interface Group {
  groupId: number // 모임 = 채팅방
  name: string // 1~20자 (모임-01)
  imageUrl: string | null
  memberCount: number
  lastMessageAt: string // 최근 대화 순 정렬에 써요
}

/** 장소 카드 종류 (지도-04) */
export type PlaceCardType = 'wish' | 'plan' | 'moment' | 'basic' // basic = 저장 안 한 장소

/** 채팅방에 공유한 장소 카드 종류 (지도-08). WISH · PLAN · MOMENT · BASIC */
export type ShareCardType = Uppercase<PlaceCardType>

/**
 * 장소 업종 (P-지도-02 · 03)
 * RESTAURANT 음식점 · CAFE 카페 · CULTURE 문화시설 → 장소 칩 필터와 일반 핀
 * PLAY 놀거리 · ETC 기타 → 검색으로만 찾고, 저장했으면 장소 필터를 끈 상태에서만 보임
 */
export type PlaceCategory = 'RESTAURANT' | 'CAFE' | 'CULTURE' | 'PLAY' | 'ETC'

/** 영업 상태 : 영업 중 · 폐업 · 확인 불가. 확인 불가는 영업 중과 똑같이 보여줘요 (백엔드 확인 중) */
export type PlaceStatus = 'OPEN' | 'CLOSED' | 'UNKNOWN'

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
  status: PlaceStatus // CLOSED → 회색 핀 + "폐업한 장소예요" (P-지도-08)
}

/**
 * 약속 상태. 코드에서 약속은 Plan 이라고 불러요.
 * 지도 카드(A)와 채팅 상단 카드(B)가 같은 타입을 써야 해요.
 */
export type PlanStatus =
  | 'NEGOTIATING' // 날짜 정하는 중
  | 'NO_OVERLAP' // 겹치는 날 없음 (이틀 뒤 자동 취소)
  | 'CONFIRMED' // 확정
  | 'COLLECTING' // 베스트 컷 모으는 중
  | 'COMPLETED' // 끝남
  | 'CANCELED' // 취소 (L 하나)

export interface Plan {
  planId: number
  groupId: number
  placeId: number
  proposerId: number
  status: PlanStatus
  rangeStart: string // YYYY-MM-DD, 그날부터 2주
  confirmedDate: string | null
  respondedCount: number
  memberCount: number
}

/** 채팅 메시지 종류. 장소 공유(A), 모먼트 공유(C)도 채팅(B)이 그려요. */
export type ChatMessage =
  | ChatMessageBase<'TEXT', { text: string }>
  | ChatMessageBase<'IMAGE', { imageUrls: string[] }>
  | ChatMessageBase<'PLACE_SHARE', { place: Place; cardType: ShareCardType }> // 누르면 useOpenSharedPlace (features/map)
  | ChatMessageBase<'MOMENT_SHARE', { momentId: number; imageUrl: string }>
  | ChatMessageBase<SystemMessageType, { text: string }>

/** 가운데에 뜨는 안내 메시지. 보낸 사람이 없어요 */
export type SystemMessageType =
  | 'PLAN_PROPOSED' // 약속 제안
  | 'PLAN_REPROPOSED' // 다시 제안
  | 'PLAN_NO_OVERLAP' // 겹치는 날 없음
  | 'PLAN_PERIOD_ENDED' // 고르는 기간 종료
  | 'PLAN_CONFIRMED' // 약속 확정
  | 'PLAN_CANCELED' // 약속 취소
  | 'GROUP_CREATED' // 모임 생성
  | 'MEMBER_JOINED' // 멤버 입장

interface ChatMessageBase<T extends string, P> {
  type: T
  messageId: number
  groupId: number
  sender: Pick<User, 'userId' | 'name' | 'profileImageUrl'> | null // 안내 메시지는 null
  createdAt: string // ISO, 한국 시간 포함
  payload: P
}
