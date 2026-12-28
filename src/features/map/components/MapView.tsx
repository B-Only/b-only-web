import { useCallback, useEffect, type CSSProperties, type ReactNode } from 'react'
import {
  AdvancedMarker,
  AdvancedMarkerAnchorPoint,
  APILoadingStatus,
  APIProvider,
  Map,
  useApiLoadingStatus,
  useMap,
} from '@vis.gl/react-google-maps'
import { cn } from '@/shared/lib/cn'
import { useOnline } from '@/shared/lib/useOnline'
import { ErrorState, OfflineArt, Skeleton, toast } from '@/shared/ui'
import { DEFAULT_ZOOM, MIN_ZOOM, SEOUL_CITY_HALL, type LatLng, type MapBounds } from '../constants'
import { centerBelow, fitView } from '../lib/mercator'
import { useLastViewStore } from '../store'
import { DevMap, DevMarker, useDevMap } from './DevMap'

/**
 * 바탕 지도 (지도-01)
 * ─────────────────────────────────────────────────────────────
 * 구글 지도 SDK(@vis.gl/react-google-maps)는 이 파일에서만 써요.
 * 다른 파일은 아래 props 와 <MapMarker> 로만 지도를 다뤄서, 지도 SDK가 바뀌어도 이 파일만 고치면 돼요.
 *
 *   <MapView focus={{ ...pos }} onViewChange={setView}>
 *     <MapMarker position={pos}>…</MapMarker>
 *   </MapView>
 */
export interface MapFocus extends LatLng {
  /** 지금보다 덜 확대돼 있으면 이만큼 확대해요 */
  minZoom?: number
  /** 화면 가운데보다 이만큼(px) 위에 보여줘요. 카드가 핀을 가리지 않게 할 때 써요 */
  offsetY?: number
}

export interface MapViewState {
  center: LatLng
  zoom: number
  bounds: MapBounds
}

export interface MapViewProps {
  /** 이 위치로 지도를 옮겨요. 새 객체를 넣을 때마다 옮겨서, 같은 곳을 다시 눌러도 움직여요 */
  focus?: MapFocus
  /** 이 위치들이 한 화면에 다 보이게 맞춰요. 새 배열을 넣을 때마다 옮겨요 (검색 결과) */
  fit?: LatLng[]
  /** 지도 아래쪽을 덮는 시트의 높이(px). 구글 로고와 저작권 글자를 그 위로 올려요 */
  coveredBottom?: number
  /** 지도가 움직이다 멈출 때마다. 다시 만들어지지 않는 함수(setState 등)를 넣어 주세요 */
  onViewChange?: (view: MapViewState) => void
  /** 핀이 아닌 빈 곳을 눌렀을 때 */
  onMapClick?: () => void
  children?: ReactNode
}

const API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY
const LIBRARIES = ['marker']
// 커스텀 핀(AdvancedMarker)에 필요해요. 없으면 구글이 제공하는 개발용 ID를 써요
const MAP_ID = import.meta.env.VITE_GOOGLE_MAP_ID || 'DEMO_MAP_ID'

/**
 * 구글 약관에 따라 로고와 저작권 글자가 가려지면 안 돼요. 위치를 바꾸는 옵션이 없어서 CSS로 올려요.
 * 구글이 지도 안쪽 구조를 바꾸면 다시 가려질 수 있으니, 지도 버전을 올릴 때 확인해 주세요.
 */
const LIFT_LOGO =
  "[&_.gm-style_div:has(>a[href*='/maps?ll='])]:bottom-(--map-covered)! [&_.gm-style_div:has(>.gm-style-cc)]:bottom-(--map-covered)!"

export function MapView({ onViewChange, ...rest }: MapViewProps) {
  const online = useOnline()
  const rememberView = useCallback(
    (view: MapViewState) => {
      useLastViewStore.setState({ view: { center: view.center, zoom: view.zoom } })
      onViewChange?.(view)
    },
    [onViewChange],
  )
  const props = { ...rest, onViewChange: rememberView }

  // P-예외-09: 인터넷 끊김 → 지도 자리에 안내 + [다시 시도]
  if (!online) {
    return (
      <MapMessage>
        {/* 다시 연결되면 지도가 저절로 돌아와요 */}
        <ErrorState onRetry={() => toast('인터넷 연결을 확인해 주세요')} />
      </MapMessage>
    )
  }
  if (!API_KEY) {
    // 키가 없으면 개발 모드는 연습용 지도, 배포는 실패 화면
    return import.meta.env.DEV ? <DevMap {...props} /> : <MapFailed />
  }
  return (
    // marker: 핀 코드를 지도와 함께 미리 받아서 핀이 늦게 뜨지 않게 해요
    <APIProvider apiKey={API_KEY} language="ko" region="KR" libraries={LIBRARIES}>
      <GoogleMap {...props} />
    </APIProvider>
  )
}

function GoogleMap({
  focus,
  fit,
  coveredBottom = 0,
  onViewChange,
  onMapClick,
  children,
}: MapViewProps) {
  const status = useApiLoadingStatus()
  const lastView = useLastViewStore.getState().view
  if (status === APILoadingStatus.FAILED || status === APILoadingStatus.AUTH_FAILURE) {
    return <MapFailed />
  }

  return (
    <div
      className={cn('relative h-full w-full', LIFT_LOGO)}
      style={{ '--map-covered': `${coveredBottom}px` } as CSSProperties}
    >
      {status !== APILoadingStatus.LOADED && <Skeleton className="absolute inset-0 rounded-none" />}
      <Map
        mapId={MAP_ID}
        defaultCenter={lastView?.center ?? SEOUL_CITY_HALL}
        defaultZoom={lastView?.zoom ?? DEFAULT_ZOOM}
        minZoom={MIN_ZOOM}
        gestureHandling="greedy" // 한 손가락으로 지도 이동
        disableDefaultUI // 구글 기본 버튼은 숨기고 우리 버튼을 써요
        clickableIcons={false} // 구글 자체 장소 아이콘은 눌리지 않게
        onClick={onMapClick}
        onIdle={({ map }) => {
          const bounds = map.getBounds()
          const center = map.getCenter()
          if (!bounds || !center) return
          const sw = bounds.getSouthWest()
          const ne = bounds.getNorthEast()
          onViewChange?.({
            center: center.toJSON(),
            zoom: map.getZoom() ?? DEFAULT_ZOOM,
            bounds: { swLat: sw.lat(), swLng: sw.lng(), neLat: ne.lat(), neLng: ne.lng() },
          })
        }}
        className="h-full w-full"
      >
        <FocusOn target={focus} />
        <FitTo points={fit} />
        {children}
      </Map>
    </div>
  )
}

/** focus 가 바뀌면 지도를 부드럽게 옮겨요 */
function FocusOn({ target }: { target?: MapFocus }) {
  const map = useMap()
  useEffect(() => {
    if (!map || !target) return
    const zoom = Math.max(map.getZoom() ?? DEFAULT_ZOOM, target.minZoom ?? 0)
    if (zoom !== map.getZoom()) map.setZoom(zoom)
    map.panTo(centerBelow(target, zoom, target.offsetY ?? 0))
  }, [map, target])
  return null
}

function FitTo({ points }: { points?: LatLng[] }) {
  const map = useMap()
  useEffect(() => {
    if (!map || !points?.length) return
    const { clientWidth: width, clientHeight: height } = map.getDiv()
    map.moveCamera(fitView(points, { width, height }))
  }, [map, points])
  return null
}

export interface MapMarkerProps {
  position: LatLng
  /** 클수록 위에 보여요 */
  zIndex?: number
  /** 화면 읽어주는 기능에서 쓰는 이름 */
  title?: string
  onClick?: () => void
  /** 핀 모양. 가운데가 좌표에 와요 */
  children: ReactNode
}

/** 지도 위에 올리는 것(핀, 내 위치 점)은 모두 이걸 써요 */
export function MapMarker({ position, ...props }: MapMarkerProps) {
  const project = useDevMap()
  if (project) return <DevMarker project={project} position={position} {...props} />
  return (
    <AdvancedMarker position={position} anchorPoint={AdvancedMarkerAnchorPoint.CENTER} {...props} />
  )
}

/** 바탕 지도를 못 불러왔을 때 (1-1 · 바탕 지도 불러오기 실패) */
function MapFailed() {
  return (
    <MapMessage>
      {/* 구글 지도 스크립트는 한 번 실패하면 다시 불러올 수 없어서 새로고침으로 다시 시도해요 */}
      <ErrorState
        icon={<OfflineArt className="size-24" />}
        title="지도를 불러오지 못했어요"
        onRetry={() => window.location.reload()}
      />
    </MapMessage>
  )
}

function MapMessage({ children }: { children: ReactNode }) {
  return <div className="bg-bg flex h-full w-full items-center justify-center">{children}</div>
}
