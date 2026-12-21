import { useEffect, type ReactNode } from 'react'
import {
  AdvancedMarker,
  APILoadingStatus,
  APIProvider,
  Map,
  useApiLoadingStatus,
  useMap,
} from '@vis.gl/react-google-maps'
import { useOnline } from '@/shared/lib/useOnline'
import { ErrorState, Skeleton } from '@/shared/ui'
import { DEFAULT_ZOOM, SEOUL_CITY_HALL, type LatLng } from '../constants'

/**
 * 바탕 지도 (지도-01)
 * ─────────────────────────────────────────────────────────────
 * 구글 지도 SDK(@vis.gl/react-google-maps)는 이 파일에서만 써요.
 * 다른 파일은 아래 props 로만 지도를 다뤄서, 지도 SDK가 바뀌어도 이 파일만 고치면 돼요.
 *
 *   <MapView focus={{ ...pos, key: Date.now() }} myPosition={pos} />
 */
export interface MapViewProps {
  /** 이 위치로 지도를 옮겨요. key 가 바뀔 때마다 옮겨서, 같은 곳을 다시 눌러도 움직여요 */
  focus?: LatLng & { key: number }
  /** 내 위치 파란 점 */
  myPosition?: LatLng | null
  children?: ReactNode
}

const API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY
// 커스텀 핀(AdvancedMarker)에 필요해요. 없으면 구글이 제공하는 개발용 ID를 써요
const MAP_ID = import.meta.env.VITE_GOOGLE_MAP_ID || 'DEMO_MAP_ID'

export function MapView(props: MapViewProps) {
  if (!API_KEY) return <MissingKey />

  return (
    <APIProvider apiKey={API_KEY} language="ko" region="KR">
      <MapCanvas {...props} />
    </APIProvider>
  )
}

function MapCanvas({ focus, myPosition, children }: MapViewProps) {
  const status = useApiLoadingStatus()
  const online = useOnline()

  // P-예외-09: 인터넷 끊김 · 바탕 지도 실패 → 지도 자리에 안내 + [다시 시도]
  if (!online) {
    return (
      <MapMessage>
        <ErrorState
          title="인터넷 연결을 확인해 주세요"
          description="연결되면 지도를 다시 보여줘요"
          onRetry={() => window.location.reload()}
        />
      </MapMessage>
    )
  }
  if (status === APILoadingStatus.FAILED || status === APILoadingStatus.AUTH_FAILURE) {
    return (
      <MapMessage>
        {/* 구글 지도 스크립트는 한 번 실패하면 다시 불러올 수 없어서 새로고침으로 다시 시도해요 */}
        <ErrorState title="지도를 불러오지 못했어요" onRetry={() => window.location.reload()} />
      </MapMessage>
    )
  }

  return (
    <div className="relative h-full w-full">
      {status !== APILoadingStatus.LOADED && <Skeleton className="absolute inset-0 rounded-none" />}
      <Map
        mapId={MAP_ID}
        defaultCenter={SEOUL_CITY_HALL}
        defaultZoom={DEFAULT_ZOOM}
        gestureHandling="greedy" // 한 손가락으로 지도 이동
        disableDefaultUI // 구글 기본 버튼은 숨기고 우리 버튼을 써요
        clickableIcons={false} // 구글 자체 장소 아이콘은 눌리지 않게
        className="h-full w-full"
      >
        <FocusOn target={focus} />
        {myPosition && (
          <AdvancedMarker position={myPosition} zIndex={0}>
            <span
              aria-label="내 위치"
              className="bg-blue-normal shadow-float block size-4 rounded-full border-2 border-white"
            />
          </AdvancedMarker>
        )}
        {children}
      </Map>
    </div>
  )
}

/** focus 가 바뀌면 지도를 부드럽게 옮겨요 */
function FocusOn({ target }: { target?: MapViewProps['focus'] }) {
  const map = useMap()
  useEffect(() => {
    if (map && target) map.panTo({ lat: target.lat, lng: target.lng })
  }, [map, target])
  return null
}

function MapMessage({ children }: { children: ReactNode }) {
  return <div className="bg-bg-sub flex h-full w-full items-center justify-center">{children}</div>
}

/** 키가 없을 때 (개발용 안내). 배포에는 키가 꼭 있어야 해요 */
function MissingKey() {
  return (
    <MapMessage>
      <div className="px-6 text-center">
        <p className="text-body-1 font-semibold text-gray-800">구글 지도 키가 없어요</p>
        <p className="text-body-2 mt-2 text-gray-500">
          .env.local 의 VITE_GOOGLE_MAPS_API_KEY 에 키를 넣고 개발 서버를 다시 켜 주세요
        </p>
      </div>
    </MapMessage>
  )
}
