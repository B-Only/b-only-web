import { Navigate, Route, Routes, useLocation } from 'react-router'
import { ProfileForm } from '@/features/auth/components/ProfileForm'
import { SignupDone } from '@/features/auth/components/SignupDone'
import { TermDetail } from '@/features/auth/components/TermDetail'
import { TermsAgreement } from '@/features/auth/components/TermsAgreement'
import { signupTokenStorage, useAuthStore } from '@/features/auth/store'
import { Placeholder } from './Placeholder'

/** 가입 화면 모음. 가입-03 ~ 05 */
export function SignupPage() {
  const { pathname } = useLocation()
  const isLoggedIn = useAuthStore((s) => s.isLoggedIn)

  // 가입 전 화면은 임시 토큰, 가입 후 화면은 로그인 필요
  const isAfterSignup = pathname === '/signup/done' || pathname === '/signup/permission'
  const canEnter = isAfterSignup ? isLoggedIn : Boolean(signupTokenStorage.get())
  if (!canEnter) return <Navigate to="/login" replace />

  return (
    <div className="flex min-h-0 flex-1 flex-col pt-[env(safe-area-inset-top)] pb-[max(2rem,env(safe-area-inset-bottom))]">
      <Routes>
        <Route index element={<TermsAgreement />} />
        <Route path="terms/:type" element={<TermDetail />} />
        <Route path="profile" element={<ProfileForm />} />
        <Route path="done" element={<SignupDone />} />
        <Route
          path="permission"
          element={<Placeholder title="권한 안내" owner="C" features="가입-05" />}
        />
        <Route path="*" element={<Navigate to="/signup" replace />} />
      </Routes>
    </div>
  )
}
