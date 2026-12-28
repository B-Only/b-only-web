import { MIN_ZOOM, type LatLng } from '../constants'

// 구글 지도와 같은 투영법(Web Mercator)으로 좌표 ↔ 화면 픽셀을 바꿔요

const worldSize = (zoom: number) => 256 * 2 ** zoom

export const toPixel = ({ lat, lng }: LatLng, zoom: number) => {
  const sin = Math.sin((lat * Math.PI) / 180)
  return {
    x: ((lng + 180) / 360) * worldSize(zoom),
    y: (0.5 - Math.log((1 + sin) / (1 - sin)) / (4 * Math.PI)) * worldSize(zoom),
  }
}

export const toLatLng = ({ x, y }: { x: number; y: number }, zoom: number): LatLng => {
  const n = Math.PI * (1 - (2 * y) / worldSize(zoom))
  return {
    lat: (Math.atan(Math.sinh(n)) * 180) / Math.PI,
    lng: (x / worldSize(zoom)) * 360 - 180,
  }
}

/** pos 가 화면 가운데보다 px 만큼 위에 오도록 하는 지도 중심. 카드가 핀을 가리지 않게 할 때 써요 */
export const centerBelow = (pos: LatLng, zoom: number, px: number): LatLng => {
  const { x, y } = toPixel(pos, zoom)
  return toLatLng({ x, y: y + px }, zoom)
}

const FIT_PADDING = { top: 110, bottom: 90, side: 48 } // 검색창과 버튼에 핀이 가리지 않게
const MAX_FIT_ZOOM = 17

/** 모든 위치가 한 화면에 보이는 지도 중심과 확대 정도 */
export function fitView(points: LatLng[], size: { width: number; height: number }) {
  let zoom = MAX_FIT_ZOOM + 1
  let box
  do {
    zoom -= 1
    const pixels = points.map((p) => toPixel(p, zoom))
    const xs = pixels.map((p) => p.x)
    const ys = pixels.map((p) => p.y)
    box = {
      left: Math.min(...xs),
      right: Math.max(...xs),
      top: Math.min(...ys),
      bottom: Math.max(...ys),
    }
  } while (
    zoom > MIN_ZOOM &&
    (box.right - box.left > size.width - FIT_PADDING.side * 2 ||
      box.bottom - box.top > size.height - FIT_PADDING.top - FIT_PADDING.bottom)
  )
  const center = toLatLng(
    {
      x: (box.left + box.right) / 2,
      y: (box.top + box.bottom - FIT_PADDING.top + FIT_PADDING.bottom) / 2,
    },
    zoom,
  )
  return { center, zoom }
}
