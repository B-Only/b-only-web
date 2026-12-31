import { Navigate } from 'react-router'
import { ServiceIntro } from '@/features/auth/components/ServiceIntro'
import { useAuthStore } from '@/features/auth/store'
import { toast } from '@/shared/ui'

/** 로그인 전 첫 화면. 가입-01 (서비스 소개) · 가입-02 (카카오 로그인) */
export function LoginPage() {
  const isLoggedIn = useAuthStore((s) => s.isLoggedIn)
  if (isLoggedIn) return <Navigate to="/map" replace />

  // TODO(가입-02): 카카오 로그인 연결
  return <ServiceIntro onKakaoStart={() => toast('카카오 로그인은 준비 중이에요')} />
}
