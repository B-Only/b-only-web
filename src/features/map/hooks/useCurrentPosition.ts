import { useCallback, useState } from 'react'
import type { LatLng } from '../constants'

export type PositionStatus = 'idle' | 'locating' | 'success' | 'denied' | 'unavailable'

/** 브라우저에 지금 위치를 한 번 물어봐요. 권한이 없으면 'denied' 로 끝나요. */
export function requestPosition(): Promise<LatLng> {
  return new Promise((resolve, reject) => {
    if (!('geolocation' in navigator)) {
      reject(new Error('unavailable'))
      return
    }
    navigator.geolocation.getCurrentPosition(
      (p) => resolve({ lat: p.coords.latitude, lng: p.coords.longitude }),
      (error) =>
        reject(new Error(error.code === error.PERMISSION_DENIED ? 'denied' : 'unavailable')),
      { enableHighAccuracy: true, timeout: 10_000, maximumAge: 60_000 },
    )
  })
}

/**
 * 내 위치 (지도-01, P-지도-01)
 *   const { status, position, locate } = useCurrentPosition()
 *   const { position, error } = await locate() // 실패하면 position 은 null
 */
export function useCurrentPosition() {
  const [status, setStatus] = useState<PositionStatus>('idle')
  const [position, setPosition] = useState<LatLng | null>(null)

  const locate = useCallback(async () => {
    setStatus('locating')
    try {
      const pos = await requestPosition()
      setPosition(pos)
      setStatus('success')
      return { position: pos, error: null }
    } catch (e) {
      const error = (e as Error).message === 'denied' ? 'denied' : 'unavailable'
      setStatus(error)
      return { position: null, error } as const
    }
  }, [])

  return { status, position, locate }
}
