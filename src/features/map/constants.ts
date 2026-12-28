/** 위도 · 경도 */
export interface LatLng {
  lat: number
  lng: number
}

/** 장소 하나를 골라 열 때의 확대 정도 */
export const PLACE_ZOOM = 16

/** 지금 보이는 지도 범위 (남서쪽 · 북동쪽 모서리) */
export interface MapBounds {
  swLat: number
  swLng: number
  neLat: number
  neLng: number
}

/** 위치 권한이 없을 때 첫 위치 (P-지도-01) */
export const SEOUL_CITY_HALL: LatLng = { lat: 37.5663, lng: 126.9779 }

/** 처음 보여줄 확대 정도 (동네가 보이는 정도) */
export const DEFAULT_ZOOM = 15

/** 가장 멀리 축소한 정도. 375px 화면에 전국이 들어와요 (1-1-5) */
export const MIN_ZOOM = 6

/**
 * 일반 핀(저장 안 한 곳)이 보이기 시작하는 확대 정도
 * ⚠️ 명세서에는 "많이 확대했을 때만"이라고만 있어요. 숫자는 임시 값이라 PM과 정하면 고쳐요
 */
export const NEARBY_MIN_ZOOM = 17
