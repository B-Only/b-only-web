import { useParams } from 'react-router'
import { InviteLink } from '@/features/group/components/InviteLink'
import { findCode } from '@/features/group/inviteCode'

/** 초대 링크 화면. 모임-03 */
export function InvitePage() {
  const { code = '' } = useParams()

  // 안전 영역은 기기마다 달라 임의값 사용
  return (
    <div className="flex min-h-0 flex-1 flex-col pt-[env(safe-area-inset-top)] pb-[max(2rem,env(safe-area-inset-bottom))]">
      <InviteLink key={code} code={findCode(code)} />
    </div>
  )
}
