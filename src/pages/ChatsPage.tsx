import { AddGroupMenu } from '@/features/chat/components/AddGroupMenu'
import { ChatRoomList } from '@/features/chat/components/ChatRoomList'

/** 채팅 목록 (채팅-01, 피그마 2-1) */
export default function ChatsPage() {
  return (
    <div className="flex min-h-full flex-col">
      {/* 제목이 왼쪽 끝에 오는 모양이라 공통 Header(제목 가운데) 대신 직접 그려요 */}
      <header className="bg-bg sticky top-0 z-30 flex shrink-0 items-center justify-between pt-[env(safe-area-inset-top)] pr-1.5 pl-4">
        <h1 className="text-title-3 py-4">채팅</h1>
        <AddGroupMenu />
      </header>
      <ChatRoomList />
    </div>
  )
}
