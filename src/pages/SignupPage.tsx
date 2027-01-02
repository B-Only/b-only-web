import { Navigate, Route, Routes, useLocation } from 'react-router'
import { PermissionGuide } from '@/features/auth/components/PermissionGuide'
import { ProfileForm } from '@/features/auth/components/ProfileForm'
import { SignupDone } from '@/features/auth/components/SignupDone'
import { TermDetail } from '@/features/auth/components/TermDetail'
import { TermsAgreement } from '@/features/auth/components/TermsAgreement'
import { signupTokenStorage, useAuthStore } from '@/features/auth/store'

/** 가입 화면 모음. 가입-03 ~ 05 */
export function SignupPage() {
  const { pathname } = useLocation()
  const isLoggedIn = useAuthStore((s) => s.isLoggedIn)

  // 가입 전 화면은 임시 토큰, 가입 후 화면은 로그인 필요
  const isAfterSignup = pathname === '/signup/done' || pathname === '/signup/permission'
  const canEnter = isAfterSignup ? isLoggedIn : Boolean(signupTokenStorage.get())
  if (!canEnter) return <Navigate to="/login" replace />

  // 안전 영역은 기기마다 달라 임의값 사용
  return (
    <div className="flex min-h-0 flex-1 flex-col pt-[env(safe-area-inset-top)] pb-[max(2rem,env(safe-area-inset-bottom))]">
      <Routes>
        <Route index element={<TermsAgreement />} />
        <Route path="terms/:type" element={<TermDetail />} />
        <Route path="profile" element={<ProfileForm />} />
        <Route path="done" element={<SignupDone />} />
        <Route path="permission" element={<PermissionGuide />} />
        <Route path="*" element={<Navigate to="/signup" replace />} />
      </Routes>
    </div>
  )
}
