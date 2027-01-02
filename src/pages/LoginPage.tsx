import { useEffect, useState } from 'react'
import { Navigate, useLocation } from 'react-router'
import { goToKakaoLogin } from '@/features/auth/api/kakaoLogin'
import { ServiceIntro } from '@/features/auth/components/ServiceIntro'
import { useAuthStore } from '@/features/auth/store'

/** 로그인 전 첫 화면. 가입-01 (서비스 소개) · 가입-02 (카카오 로그인) */
export function LoginPage() {
  const isLoggedIn = useAuthStore((s) => s.isLoggedIn)
  const location = useLocation()
  const [isLoading, setIsLoading] = useState(false)

  // 카카오 화면에서 뒤로 가기로 돌아온 경우 로딩 해제
  useEffect(() => {
    const reset = () => setIsLoading(false)
    window.addEventListener('pageshow', reset)
    return () => window.removeEventListener('pageshow', reset)
  }, [])

  if (isLoggedIn) return <Navigate to="/map" replace />

  const handleKakaoStart = () => {
    setIsLoading(true)
    goToKakaoLogin()
  }

  return (
    <ServiceIntro
      startAtLast={location.state?.startAtLast}
      isLoading={isLoading}
      onKakaoStart={handleKakaoStart}
    />
  )
}
