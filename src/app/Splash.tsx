import { useEffect, useState } from 'react'
import { cn } from '@/shared/lib/cn'

const SPLASH_MS = 1000

/** 스플래시. 공통-01 · 피그마 0-1. 페이지를 새로 열 때만 잠깐 보여요 */
export function Splash() {
  const [isVisible, setIsVisible] = useState(true)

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
      {/* 28px은 디자인 토큰에 없는 크기라 직접 적어요 */}
      <p className="text-blue-normal text-[28px] font-bold">B-only</p>
      <p className="text-caption-1 font-semibold">지도에 담고, 채팅에서 정하는 우리 약속</p>
    </div>
  )
}
