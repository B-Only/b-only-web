import { useState } from 'react'
import { useNavigate } from 'react-router'
import { SignupHeader } from '@/features/auth'
import { InviteCodeInput } from '@/features/group/components/InviteCodeInput'
import { Button } from '@/shared/ui'

/** 초대 코드 입력. 모임-02 · 피그마 0-6 */
export function JoinByCode() {
  const navigate = useNavigate()
  const [code, setCode] = useState('')
  const [isPasteFailed, setIsPasteFailed] = useState(false)

  const handleChange = (nextCode: string) => {
    setCode(nextCode)
    setIsPasteFailed(false)
  }

  const handlePasteFail = () => {
    setCode('')
    setIsPasteFailed(true)
  }

  return (
    <>
      <SignupHeader onBack={() => navigate(-1)} />

      <div className="min-h-0 flex-1 overflow-y-auto px-6.5 pt-2">
        <h1 className="text-title-1">초대 코드를 입력해 주세요</h1>
        <p className="text-body-3 text-text-tertiary mt-1 break-keep">
          초대 링크를 붙여넣기 해도 링크 뒷자리에 있는 코드만 들어가요
        </p>

        <div className="mt-6">
          <InviteCodeInput value={code} onChange={handleChange} onPasteFail={handlePasteFail} />
        </div>

        {isPasteFailed && (
          <p role="alert" className="text-caption-1 text-danger mt-2">
            붙여넣은 내용에서 초대 코드를 찾지 못했어요
          </p>
        )}
      </div>

      <div className="shrink-0 px-6 pt-3">
        {/* TODO: 모임 확인과 참여 연결 */}
        <Button fullWidth disabled>
          참여하기
        </Button>
      </div>
    </>
  )
}
