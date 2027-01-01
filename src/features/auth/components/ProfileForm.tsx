// 프로필 화면
import { Navigate, useNavigate } from 'react-router'
import { cleanName, cleanStatus, NAME_MAX, STATUS_MAX } from '@/features/auth/profileText'
import { useSignupStore } from '@/features/auth/signupStore'
import { Button } from '@/shared/ui'
import { ProfileField } from './ProfileField'
import { SignupHeader } from './SignupHeader'

/** 프로필 만들기. 가입-04 · 피그마 0-4 */
export function ProfileForm() {
  const navigate = useNavigate()
  const { agreedTermIds, name, statusMessage, setName, setStatusMessage } = useSignupStore()

  // 약관 동의 없이 들어온 경우 (새로고침 포함)
  if (agreedTermIds.length === 0) return <Navigate to="/signup" replace />

  return (
    <form
      className="flex min-h-0 flex-1 flex-col"
      onSubmit={(e) => {
        e.preventDefault()
        navigate('/signup/done')
      }}
    >
      <SignupHeader onBack={() => navigate(-1)} />

      <div className="min-h-0 flex-1 overflow-y-auto px-5 pt-3">
        <h1 className="text-title-2 text-center">친구들에게 보일 프로필을 만들어요</h1>

        {/* 기본 프로필 그림 */}
        <svg viewBox="0 0 96 96" aria-hidden className="mx-auto mt-6 size-24 rounded-full">
          <rect width="96" height="96" className="fill-gray-300" />
          <circle cx="48" cy="44" r="18" fill="white" />
          <ellipse cx="48" cy="92" rx="32" ry="24" fill="white" />
        </svg>

        <div className="mt-8 flex flex-col gap-6 pb-4">
          <ProfileField
            label="이름 *"
            hint="(1자 이상)"
            placeholder="이름을 입력해 주세요"
            value={name}
            max={NAME_MAX}
            clean={cleanName}
            onChange={setName}
          />
          <ProfileField
            label="상태 메시지"
            hint="(선택)"
            placeholder="상태 메시지를 입력해 주세요"
            value={statusMessage}
            max={STATUS_MAX}
            clean={cleanStatus}
            onChange={setStatusMessage}
          />
        </div>
      </div>

      <div className="shrink-0 px-6 pt-3">
        <Button type="submit" fullWidth disabled={!cleanName(name)}>
          다음
        </Button>
      </div>
    </form>
  )
}
