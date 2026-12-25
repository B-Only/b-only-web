import type { Group } from '@/shared/types'
import { toast } from '@/shared/ui'

const ICON_BUTTON =
  'flex size-11 shrink-0 items-center justify-center rounded-full active:bg-gray-100'

/** 채팅방 상단 바 (2-2). 이름이 왼쪽에 붙는 모양이라 공통 Header 대신 직접 그려요 */
export function ChatRoomHeader({ group, onBack }: { group?: Group; onBack: () => void }) {
  return (
    <header className="bg-bg flex min-h-15 shrink-0 items-center px-2 pt-[env(safe-area-inset-top)]">
      <button type="button" aria-label="채팅 목록으로" onClick={onBack} className={ICON_BUTTON}>
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden
          className="size-5"
        >
          <path d="m15 5-7 7 7 7" />
        </svg>
      </button>
      <span className="size-8 shrink-0 overflow-hidden rounded-full bg-gray-300">
        {group?.imageUrl && <img src={group.imageUrl} alt="" className="size-full object-cover" />}
      </span>
      <h1 className="text-body-1 ml-2 flex min-w-0 flex-1 items-baseline gap-2">
        <span className="truncate font-semibold">{group?.name}</span>
        {group && (
          <span className="text-body-2 shrink-0 text-gray-500">
            <span className="sr-only">멤버 </span>
            {group.memberCount}
          </span>
        )}
      </h1>
      {/* TODO: 채팅-04 더보기(2-12)를 만들면 이동으로 바꿔요 */}
      <button
        type="button"
        aria-label="더보기"
        onClick={() => toast('아직 준비 중인 기능이에요')}
        className={ICON_BUTTON}
      >
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className="size-6">
          <circle cx="5" cy="12" r="2" />
          <circle cx="12" cy="12" r="2" />
          <circle cx="19" cy="12" r="2" />
        </svg>
      </button>
    </header>
  )
}
