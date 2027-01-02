import { useEffect } from 'react'
import { Navigate, useBlocker, useNavigate } from 'react-router'
import { useSignupStore } from '@/features/auth/signupStore'
import { signupTokenStorage } from '@/features/auth/store'

/** 자동으로 넘어가는 시간 (ms) */
const AUTO_NEXT = 1500

/** 가입 완료. 가입-04 · 피그마 0-4-4 */
export function SignupDone() {
  const navigate = useNavigate()
  const hasName = useSignupStore((s) => s.name !== '')

  // 브라우저 뒤로 가기 막기
  useBlocker(({ historyAction }) => historyAction === 'POP')

  // 가입이 끝나 임시 토큰 삭제
  useEffect(() => signupTokenStorage.clear(), [])

  useEffect(() => {
    if (!hasName) return
    const timer = setTimeout(() => navigate('/signup/permission', { replace: true }), AUTO_NEXT)
    return () => clearTimeout(timer)
  }, [hasName, navigate])

  // 프로필 입력 없이 들어온 경우 (새로고침 포함)
  if (!hasName) return <Navigate to="/signup" replace />

  // 화면 높이에 맞춘 간격이라 임의값 사용
  return (
    <div role="status" className="mt-[29dvh] flex flex-col items-center gap-7">
      <svg
        viewBox="0 0 72 72"
        fill="none"
        aria-hidden
        className="size-18 transition duration-300 starting:scale-50 starting:opacity-0"
      >
        <linearGradient id="signup-done" x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#A8B7F8" />
          <stop offset="1" stopColor="#4460DF" />
        </linearGradient>
        <circle cx="36" cy="36" r="36" fill="url(#signup-done)" />
        {/* 체크가 그려지는 효과 */}
        <path
          d="M22 37l10 10 19-20"
          pathLength={1}
          strokeDasharray={1}
          stroke="white"
          strokeWidth="6"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="transition-all delay-200 duration-400 [stroke-dashoffset:0] starting:opacity-0 starting:[stroke-dashoffset:1]"
        />
      </svg>
      <h1 className="text-title-2">가입이 완료됐어요!</h1>
    </div>
  )
}
