import { Navigate, Route, Routes } from 'react-router'
import { CreateGroup } from '@/features/group/components/CreateGroup'
import { StartGroup } from '@/features/group/components/StartGroup'
import { Placeholder } from '@/pages/Placeholder'

/** 모임 시작 화면 모음. 모임-01 ~ 03 */
export function GroupPage() {
  // 안전 영역은 기기마다 달라 임의값 사용
  return (
    <div className="flex min-h-0 flex-1 flex-col pt-[env(safe-area-inset-top)] pb-[max(2rem,env(safe-area-inset-bottom))]">
      <Routes>
        <Route path="start" element={<StartGroup />} />
        <Route path="new" element={<CreateGroup />} />
        <Route
          path="join"
          element={<Placeholder title="초대 코드 입력" owner="C" features="모임-02" back />}
        />
        <Route path="*" element={<Navigate to="/groups/start" replace />} />
      </Routes>
    </div>
  )
}
