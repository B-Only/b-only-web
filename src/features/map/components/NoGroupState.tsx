import { EmptyState } from '@/shared/ui'
import { NoWishArt } from './icons'

/** 들어간 모임이 하나도 없을 때 (0-12 모임 고르기, 0-13 목록) */
export const NoGroupState = () => (
  <EmptyState
    icon={<NoWishArt className="size-14" />}
    title="아직 함께하는 모임이 없어요"
    description={'채팅 탭의 [+]를 눌러\n모임을 만들거나 참여할 수 있어요'}
  />
)
