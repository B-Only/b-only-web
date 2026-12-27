import {
  createContext,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent,
  type ReactNode,
} from 'react'
import { DEFAULT_ZOOM, SEOUL_CITY_HALL, type LatLng } from '../constants'
import { centerBelow, fitView, toLatLng, toPixel } from '../lib/mercator'
import { useLastViewStore } from '../store'
import type { MapViewProps } from './MapView'

/**
 * 연습용 지도. 구글 지도 키가 없는 개발 모드에서만 써요 (배포에는 안 나와요).
 * 회색 바탕에 핀 위치만 구글 지도와 같은 계산으로 보여줘요. 끌어서 이동, 휠이나 +/− 로 확대해요.
 */
type Project = (pos: LatLng) => { x: number; y: number }
const DevMapContext = createContext<Project | null>(null)

const MIN_ZOOM = 12
const MAX_ZOOM = 20
const GRID = 80

export function DevMap({ focus, fit, onViewChange, onMapClick, children }: MapViewProps) {
  const ref = useRef<HTMLDivElement>(null)
  const drag = useRef<{ x: number; y: number; moved: boolean } | null>(null)
  const [size, setSize] = useState({ width: 0, height: 0 })
  const [view, setView] = useState(
    () => useLastViewStore.getState().view ?? { center: SEOUL_CITY_HALL, zoom: DEFAULT_ZOOM },
  )
  const [lastFocus, setLastFocus] = useState<typeof focus>()
  const [lastFit, setLastFit] = useState<typeof fit>()

  if (focus && focus !== lastFocus) {
    setLastFocus(focus)
    setView((v) => {
      const zoom = Math.max(v.zoom, focus.minZoom ?? 0)
      return { center: centerBelow(focus, zoom, focus.offsetY ?? 0), zoom }
    })
  }

  if (fit?.length && fit !== lastFit && size.width) {
    setLastFit(fit)
    setView(fitView(fit, size))
  }

  useLayoutEffect(() => {
    const element = ref.current
    if (!element) return
    const observer = new ResizeObserver(() =>
      setSize({ width: element.clientWidth, height: element.clientHeight }),
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  const { origin, project } = useMemo(() => {
    const c = toPixel(view.center, view.zoom)
    const topLeft = { x: c.x - size.width / 2, y: c.y - size.height / 2 }
    const toScreen: Project = (pos) => {
      const p = toPixel(pos, view.zoom)
      return { x: p.x - topLeft.x, y: p.y - topLeft.y }
    }
    return { origin: topLeft, project: toScreen }
  }, [view, size])

  // 움직임이 멈추면 보이는 범위를 알려요 (구글 지도의 idle 과 같은 역할)
  useEffect(() => {
    if (!size.width) return
    const timer = setTimeout(() => {
      const sw = toLatLng({ x: origin.x, y: origin.y + size.height }, view.zoom)
      const ne = toLatLng({ x: origin.x + size.width, y: origin.y }, view.zoom)
      onViewChange?.({
        center: view.center,
        zoom: view.zoom,
        bounds: { swLat: sw.lat, swLng: sw.lng, neLat: ne.lat, neLng: ne.lng },
      })
    }, 200)
    return () => clearTimeout(timer)
  }, [origin, size, view, onViewChange])

  const zoomBy = (step: number) =>
    setView((v) => ({ ...v, zoom: Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, v.zoom + step)) }))

  const onPointerMove = (e: PointerEvent) => {
    const from = drag.current
    if (!from) return
    const dx = e.clientX - from.x
    const dy = e.clientY - from.y
    if (!from.moved && Math.hypot(dx, dy) < 4) return
    drag.current = { x: e.clientX, y: e.clientY, moved: true }
    setView((v) => {
      const c = toPixel(v.center, v.zoom)
      return { ...v, center: toLatLng({ x: c.x - dx, y: c.y - dy }, v.zoom) }
    })
  }

  return (
    <div
      ref={ref}
      className="relative h-full w-full touch-none overflow-hidden bg-gray-200 select-none"
      onWheel={(e) => zoomBy(e.deltaY < 0 ? 1 : -1)}
    >
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            'linear-gradient(#fff 3px, transparent 3px), linear-gradient(90deg, #fff 3px, transparent 3px)',
          backgroundSize: `${GRID}px ${GRID}px`,
          backgroundPosition: `${-origin.x % GRID}px ${-origin.y % GRID}px`,
        }}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId)
          drag.current = { x: e.clientX, y: e.clientY, moved: false }
        }}
        onPointerMove={onPointerMove}
        onPointerUp={() => {
          if (drag.current && !drag.current.moved) onMapClick?.()
          drag.current = null
        }}
      />
      <DevMapContext value={project}>{children}</DevMapContext>
      <div className="text-caption absolute top-32 left-4 flex items-center gap-1 text-gray-600">
        <span className="bg-bg rounded-full px-2 py-1">연습용 지도 · 확대 {view.zoom}</span>
        <button type="button" aria-label="확대" onClick={() => zoomBy(1)} className="bg-bg size-7">
          +
        </button>
        <button type="button" aria-label="축소" onClick={() => zoomBy(-1)} className="bg-bg size-7">
          −
        </button>
      </div>
    </div>
  )
}

// oxlint-disable-next-line react/only-export-components -- MapMarker 에서만 써요
export const useDevMap = () => useContext(DevMapContext)

export function DevMarker({
  project,
  position,
  zIndex,
  title,
  onClick,
  children,
}: {
  project: Project
  position: LatLng
  zIndex?: number
  title?: string
  onClick?: () => void
  children: ReactNode
}) {
  const { x, y } = project(position)
  return (
    <div
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      aria-label={title}
      onClick={onClick}
      onKeyDown={(e) => e.key === 'Enter' && onClick?.()}
      className="absolute -translate-1/2 cursor-pointer"
      style={{ left: x, top: y, zIndex }}
    >
      {children}
    </div>
  )
}
