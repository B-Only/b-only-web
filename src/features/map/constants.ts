/** 위도 · 경도 */
export interface LatLng {
  lat: number
  lng: number
}

/** 위치 권한이 없을 때 첫 위치 (P-지도-01) */
export const SEOUL_CITY_HALL: LatLng = { lat: 37.5663, lng: 126.9779 }

/** 처음 보여줄 확대 정도 (동네가 보이는 정도) */
export const DEFAULT_ZOOM = 15
