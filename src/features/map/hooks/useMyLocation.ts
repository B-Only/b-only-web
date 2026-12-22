import { useState } from 'react'
import { toast } from '@/shared/ui'
import type { LatLng } from '../constants'
import { useCurrentPosition } from './useCurrentPosition'

/** [내 위치] 버튼. 위치를 받으면 onFound, 권한이 없으면 안내 시트, 못 찾으면 토스트 (지도-01) */
export function useMyLocation(onFound: (position: LatLng) => void) {
  const { status, position, locate } = useCurrentPosition()
  const [offSheetOpen, setOffSheetOpen] = useState(false)

  const goToMyPosition = async () => {
    const { position: pos, error } = await locate()
    if (pos) onFound(pos)
    else if (error === 'denied') setOffSheetOpen(true)
    else toast('내 위치를 찾을 수 없어요')
  }

  return {
    position,
    locate,
    locating: status === 'locating',
    goToMyPosition,
    offSheetOpen,
    closeOffSheet: () => setOffSheetOpen(false),
  }
}
