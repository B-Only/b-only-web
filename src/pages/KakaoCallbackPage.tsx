import { useEffect, useRef } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { checkKakaoState, postKakaoLogin } from '@/features/auth/api/kakaoLogin'
import { ServiceIntro } from '@/features/auth/components/ServiceIntro'
import { getNextPath, signupTokenStorage, useAuthStore } from '@/features/auth/store'
import { failMessage } from '@/shared/lib/text'
import { toast } from '@/shared/ui'

/** 카카오 로그인 중 화면. 가입-02 · 피그마 0-2 */
export function KakaoCallbackPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const login = useAuthStore((s) => s.login)
  const hasStarted = useRef(false)

  useEffect(() => {
    // 카카오 코드는 1회용이라 중복 요청 방지
    if (hasStarted.current) return
    hasStarted.current = true

    // 초대 링크로 왔으면 초대 화면으로 복귀
    const goBack = () =>
      navigate(getNextPath('/login'), { replace: true, state: { startAtLast: true } })

    // 카카오 화면에서 취소
    if (searchParams.get('error') === 'access_denied') {
      goBack()
      return
    }

    const code = searchParams.get('code')
    if (!code || !checkKakaoState(searchParams.get('state'))) {
      toast('로그인하지 못했어요. 잠시 후 다시 시도해 주세요')
      goBack()
      return
    }

    postKakaoLogin(code)
      .then((result) => {
        if (result.isNewUser) {
          signupTokenStorage.set(result.signupToken)
          navigate('/signup', { replace: true })
        } else {
          login(result.accessToken, result.refreshToken)
          navigate(getNextPath('/map'), { replace: true })
        }
      })
      .catch((error) => {
        toast(failMessage('로그인하지', error))
        goBack()
      })
  }, [login, navigate, searchParams])

  return <ServiceIntro startAtLast isLoading onKakaoStart={() => {}} />
}
