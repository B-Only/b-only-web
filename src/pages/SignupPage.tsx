// 가입 화면들을 모아두는 곳
import { Navigate, Route, Routes } from 'react-router'
import { TermDetail } from '@/features/auth/components/TermDetail'
import { TermsAgreement } from '@/features/auth/components/TermsAgreement'
import { signupTokenStorage } from '@/features/auth/store'
import { Placeholder } from './Placeholder'

/** 가입 화면 모음. 가입-03 ~ 05 */
export function SignupPage() {
  // 카카오 로그인 없이 들어온 경우
  if (!signupTokenStorage.get()) return <Navigate to="/login" replace />

  return (
    <div className="flex min-h-0 flex-1 flex-col pt-[env(safe-area-inset-top)] pb-[max(2rem,env(safe-area-inset-bottom))]">
      <Routes>
        <Route index element={<TermsAgreement />} />
        <Route path="terms/:type" element={<TermDetail />} />
        <Route
          path="profile"
          element={<Placeholder title="프로필 만들기" owner="C" features="가입-04" back />}
        />
        <Route path="*" element={<Navigate to="/signup" replace />} />
      </Routes>
    </div>
  )
}
