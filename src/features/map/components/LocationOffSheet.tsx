import { useState } from 'react'
import { BottomSheet, Button } from '@/shared/ui'
import { LocationOffArt } from './icons'

/** 위치 권한이 꺼져 있을 때 [내 위치]를 누르면 떠요 (1-1 · 위치 권한 꺼짐) */
export function LocationOffSheet({ onClose }: { onClose: () => void }) {
  const [showGuide, setShowGuide] = useState(false)

  return (
    <BottomSheet open onClose={onClose}>
      <div className="flex flex-col items-center text-center">
        <LocationOffArt className="size-24" />
        <h2 className="text-body-1 mt-2 font-bold">위치 권한이 꺼져 있어요</h2>
        <p className="text-caption mt-1 text-gray-700">
          휴대폰 설정 › 비온리 › 위치에서 허용하면 내 위치 주변을 볼 수 있어요. 지금은 우리 모임
          장소가 다 보이게 보여드리고 있어요.
        </p>
        {/* ⚠️ 웹(PWA)은 휴대폰 설정 화면을 직접 열 수 없어서 켜는 방법을 글로 알려줘요. 문구는 PM과 정하기 */}
        {showGuide && (
          <p role="status" className="text-caption bg-bg-sub rounded-card mt-3 w-full p-3">
            브라우저의 사이트 설정에서 위치를 허용으로 바꾼 뒤 다시 눌러 주세요
          </p>
        )}
        <Button fullWidth className="mt-5" onClick={() => setShowGuide(true)}>
          설정 열기
        </Button>
        <Button variant="ghost" size="md" className="mt-1 font-medium" onClick={onClose}>
          괜찮아요
        </Button>
      </div>
    </BottomSheet>
  )
}
