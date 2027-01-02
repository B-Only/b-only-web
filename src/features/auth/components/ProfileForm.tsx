import type { FormEvent } from 'react'
import { Navigate, useBlocker, useNavigate } from 'react-router'
import { useSignupMutation } from '@/features/auth/api/signup'
import { hasAgreedRequired, useTermsQuery } from '@/features/auth/api/terms'
import {
  cleanName,
  cleanStatus,
  finishName,
  finishStatus,
  NAME_MAX,
  STATUS_MAX,
} from '@/features/auth/profileText'
import { useSignupStore } from '@/features/auth/signupStore'
import { signupTokenStorage, useAuthStore } from '@/features/auth/store'
import { ApiError } from '@/shared/api/types'
import { failMessage } from '@/shared/lib/text'
import { Button, Spinner, toast } from '@/shared/ui'
import { ProfileField } from '@/features/auth/components/ProfileField'
import { ProfilePhoto } from '@/features/auth/components/ProfilePhoto'
import { SignupHeader } from '@/features/auth/components/SignupHeader'

/** 프로필 만들기. 가입-04 · 피그마 0-4 */
export function ProfileForm() {
  const navigate = useNavigate()
  const login = useAuthStore((s) => s.login)
  const { mutate: signup, isPending } = useSignupMutation()
  const { data: terms } = useTermsQuery()
  const {
    agreedTermIds,
    name,
    statusMessage,
    photo,
    photoUrl,
    setName,
    setStatusMessage,
    setPhoto,
  } = useSignupStore()

  // 가입 중에는 뒤로 가기 막기
  useBlocker(({ historyAction }) => isPending && historyAction === 'POP')

  // 필수 약관 동의 없이 들어온 경우 (새로고침 포함)
  const isAgreed = hasAgreedRequired(terms, agreedTermIds)
  if (agreedTermIds.length === 0 || (terms && !isAgreed)) return <Navigate to="/signup" replace />

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    const input = {
      name: finishName(name),
      statusMessage: finishStatus(statusMessage),
      photo,
      agreedTermIds,
    }
    signup(input, {
      onSuccess: ({ accessToken, refreshToken }) => {
        login(accessToken, refreshToken)
        navigate('/signup/done', { replace: true })
      },
      onError: (error) => {
        // 임시 토큰 만료
        if (error instanceof ApiError && error.status === 401) {
          signupTokenStorage.clear()
          toast('로그인 시간이 지났어요. 다시 로그인해 주세요')
          navigate('/login', { replace: true, state: { startAtLast: true } })
          return
        }
        toast(failMessage('가입하지', error))
      },
    })
  }

  return (
    <form className="flex min-h-0 flex-1 flex-col" onSubmit={handleSubmit}>
      {/* 가입 중에는 전부 못 누름 */}
      <fieldset disabled={isPending} className="contents">
        <SignupHeader onBack={() => navigate(-1)} />

        <div className="min-h-0 flex-1 overflow-y-auto px-5 pt-3">
          <h1 className="text-title-2 text-center">친구들에게 보일 프로필을 만들어요</h1>

          <div className="mt-6">
            <ProfilePhoto photoUrl={photoUrl} onChange={setPhoto} />
          </div>

          <div className="mt-8 flex flex-col gap-6 pb-4">
            <ProfileField
              label="이름 *"
              hint="(1자 이상)"
              placeholder="이름을 입력해 주세요"
              value={name}
              max={NAME_MAX}
              limitMessage={`이름은 ${NAME_MAX}자까지 쓸 수 있어요`}
              clean={cleanName}
              finish={finishName}
              onChange={setName}
            />
            <ProfileField
              label="상태 메시지"
              hint="(선택)"
              placeholder="상태 메시지를 입력해 주세요"
              value={statusMessage}
              max={STATUS_MAX}
              limitMessage={`상태 메시지는 ${STATUS_MAX}자까지 쓸 수 있어요`}
              clean={cleanStatus}
              finish={finishStatus}
              onChange={setStatusMessage}
            />
          </div>
        </div>

        <div className="shrink-0 px-6 pt-3">
          <Button type="submit" fullWidth disabled={!finishName(name) || !isAgreed}>
            {isPending ? (
              <>
                <Spinner className="size-4" /> 가입 중
              </>
            ) : (
              '다음'
            )}
          </Button>
        </div>
      </fieldset>
    </form>
  )
}
