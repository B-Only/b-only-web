import type { Place, PlaceCardType } from '@/shared/types'

/**
 * 지도 파트 타입 (A 담당). 백엔드에 제안한 모양이에요 (확정 전).
 * 한 장소(place)에 우리 모임들의 기록(records)이 붙어 있어요.
 */
export interface RecordGroup {
  groupId: string
  name: string
  imageUrl: string | null
  memberCount: number
  lastMessageAt: string // 최근 대화 순 정렬에 써요
}

export interface WishRecord {
  type: 'WISH'
  group: RecordGroup
  wishId: number
  likeCount: number
  isLikedByMe: boolean
  savedBy: { userId: string; name: string | null } // 나간 · 탈퇴한 멤버는 name 이 null
  savedAt: string
}

export interface AppointmentRecord {
  type: 'APPOINTMENT'
  group: RecordGroup
  appointmentId: string
  status: 'COORDINATING' | 'CONFIRMED' // 조율 중 | 확정
  proposedAt: string
  date: string | null // 확정된 날 YYYY-MM-DD
  respondedCount: number
  memberCount: number // 응답 대상 (나간 멤버 제외)
}

export interface MomentRecord {
  type: 'MOMENT'
  group: RecordGroup
  momentId: string
  visitedAt: string // YYYY-MM-DD
  isOpened: boolean
  uploadedCount: number
  memberCount: number // 올릴 사람 (나간 멤버 제외)
  thumbnailUrl: string | null
}

export type PlaceRecord = WishRecord | AppointmentRecord | MomentRecord

export interface PlaceEntry {
  place: Place
  records: PlaceRecord[] // 저장 안 한 곳은 []
}

/** 장소 검색 결과 (지도-06) */
export interface PlaceSearchResult {
  totalCount: number
  saved: PlaceEntry[] // 우리 모임이 저장한 곳
  others: Place[]
}

/** 위시에 담을 모임 고르기의 한 줄 (위시-01) */
export interface PlaceGroup {
  groupId: string
  name: string
  imageUrl: string | null
  lastMessageAt: string
  hasWish: boolean
  hasAppointmentHere: boolean // 이 장소로 약속을 잡음 (조율 중 · 확정)
  hasVisited: boolean // 이 장소에서 만난 모먼트가 있음
}

/** 장소 카드 1장. 같은 종류를 여러 모임이 저장하면 카드 1장 안에 모임별 줄이 생겨요 */
export type PlaceCard =
  | { type: 'appointment'; place: Place; rows: AppointmentRecord[] }
  | { type: 'wish'; place: Place; rows: WishRecord[] }
  | { type: 'moment'; place: Place; rows: MomentRecord[] }
  | { type: 'none'; place: Place; rows: [] }

/** 다른 화면에서 장소를 골라 지도 홈으로 올 때 넘기는 값. useOpenPlace 로 보내요 */
export interface MapPageState {
  openPlace?: PlaceEntry
  cardType?: PlaceCardType
}

/** 알림 (지도-07). 문구 두 줄은 푸시와 같이 서버가 만들어 주는 모양으로 제안했어요 (확정 전) */
export interface AppNotification {
  notificationId: number
  group: Pick<RecordGroup, 'groupId' | 'name' | 'imageUrl'>
  title: string // 민지님이 콕 찔렀어요 👉
  subtitle: string // 204 · 소소한 파스타 성수 · 되는 날을 골라 주세요
  createdAt: string
  isRead: boolean
  target: NotificationTarget | null // null 이면 눌러도 이동하지 않아요 (약속 취소)
}

export type NotificationTarget =
  | { kind: 'CHAT'; groupId: string; pickDates?: boolean } // pickDates : 되는 날 고르기 시트까지 열기 (콕 찌르기)
  | { kind: 'MOMENT'; momentId: string }

export interface NotificationPage {
  items: AppNotification[]
  nextCursor: string | null
  hasUnread: boolean // 아직 안 불러온 알림까지 포함해서
}
