import { useEffect, useState } from 'react'
import { MapView, type MapViewProps } from '@/features/map/components/MapView'
import { MyLocationButton } from '@/features/map/components/MyLocationButton'
import { useCurrentPosition } from '@/features/map/hooks/useCurrentPosition'
import { toast } from '@/shared/ui'

/**
 * 지도 홈 (지도-01)
 * - 첫 위치: 위치 허용이면 내 위치, 아니면 서울시청 (P-지도-01)
 * - 다음 작업: 저장 핀(지도-01), 필터(지도-02), 장소 카드(지도-04), 바텀시트 목록(지도-05)
 */
export default function MapPage() {
  const { status, position, locate } = useCurrentPosition()
  const [focus, setFocus] = useState<MapViewProps['focus']>()

  // 처음 한 번: 지도는 서울시청으로 먼저 보여주고, 위치를 받으면 내 위치로 옮겨요
  useEffect(() => {
    locate().then(({ position: pos }) => {
      if (pos) setFocus({ ...pos, key: Date.now() })
    })
  }, [locate])

  const goToMyPosition = async () => {
    const { position: pos, error } = await locate()
    if (pos) {
      setFocus({ ...pos, key: Date.now() })
      return
    }
    // ⚠️ 문구는 피그마 1-1(위치 권한 꺼짐)과 대조 필요
    toast(
      error === 'denied'
        ? '위치 권한이 꺼져 있어요. 설정에서 위치를 허용해 주세요'
        : '내 위치를 찾지 못했어요. 잠시 후 다시 시도해 주세요',
    )
  }

  return (
    <div className="relative h-full w-full">
      <MapView focus={focus} myPosition={position} />
      <div className="absolute right-4 bottom-4">
        <MyLocationButton loading={status === 'locating'} onClick={goToMyPosition} />
      </div>
    </div>
  )
}
