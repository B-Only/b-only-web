import { useEffect, useState } from 'react'
import { cn } from '@/shared/lib/cn'

const SPLASH_MS = 1000

/** 스플래시. 공통-01 · 피그마 0-1. 페이지를 새로 열 때만 표시 */
export function Splash() {
  // 카카오 로그인에서 돌아올 때는 숨김
  const [isVisible, setIsVisible] = useState(() => window.location.pathname !== '/oauth/kakao')

  useEffect(() => {
    const timer = setTimeout(() => setIsVisible(false), SPLASH_MS)
    return () => clearTimeout(timer)
  }, [])

  return (
    <div
      className={cn(
        'bg-bg max-w-app fixed inset-0 z-50 mx-auto flex flex-col items-center justify-center gap-3 pb-9 transition-all duration-300',
        !isVisible && 'invisible opacity-0',
      )}
    >
      {/* 28px: 디자인 토큰에 없는 크기 */}
      <p className="text-blue-normal text-[28px] font-bold">B-only</p>
      <p className="text-caption-1 font-semibold">지도에 담고, 채팅에서 정하는 우리 약속</p>
    </div>
  )
}
