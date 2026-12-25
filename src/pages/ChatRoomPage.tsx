import { useCallback, useEffect, useMemo } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router'
import { useGroupQuery, useMessagesQuery, useMyIdQuery } from '@/features/chat/api/messages'
import { useSendMessage } from '@/features/chat/api/sendMessage'
import { ChatRoomHeader } from '@/features/chat/components/ChatRoomHeader'
import { FullMessage } from '@/features/chat/components/FullMessage'
import { MessageInput } from '@/features/chat/components/MessageInput'
import { MessageList } from '@/features/chat/components/MessageList'
import { MessageListSkeleton } from '@/features/chat/components/MessageListSkeleton'
import { PhotoViewer } from '@/features/chat/components/PhotoViewer'
import { isNotMember } from '@/features/chat/lib/errors'
import { groupMessages } from '@/features/chat/lib/groupMessages'
import { collectPhotos } from '@/features/chat/lib/photos'
import { toRoomMessage, useFailedMessageStore } from '@/features/chat/store'
import { useDelayedFlag } from '@/shared/lib/useDelayedFlag'
import { ErrorState, toast } from '@/shared/ui'

/** 채팅방 (채팅-02, 피그마 2-2) */
export default function ChatRoomPage() {
  const { groupId = '' } = useParams()
  const navigate = useNavigate()
  const location = useLocation()

  const group = useGroupQuery(groupId)
  const myId = useMyIdQuery()
  const messages = useMessagesQuery(groupId)
  const { fetchNextPage } = messages

  // 보내지 못한 내 메시지는 서버 메시지 맨 아래에 이어 붙여요
  const failedMessages = useFailedMessageStore((s) => s.items)
  const resend = useSendMessage(groupId)
  const rows = useMemo(() => {
    if (!messages.data || !myId.data) return undefined
    const failed = failedMessages
      .filter((m) => m.groupId === groupId)
      .map((m) => toRoomMessage(m, myId.data))
    return groupMessages([...messages.data, ...failed])
  }, [messages.data, myId.data, failedMessages, groupId])

  const handleResend = (messageId: string) => {
    const message = failedMessages.find((m) => m.id === messageId)
    if (message && !message.isRetrying)
      resend.mutate({ content: message.content, failedId: messageId })
  }

  const queries = [group, myId, messages]
  const isLoaded = queries.every((q) => q.data !== undefined)
  // [다시 시도]를 누르면 다시 스켈레톤으로 (채팅 목록과 같아요)
  const isFailed = !isLoaded && queries.some((q) => q.isError && !q.isFetching)
  const isLoading = !isLoaded && !isFailed
  const showSkeleton = useDelayedFlag(isLoading)

  const hasLeft = isNotMember(group.error) || isNotMember(messages.error)
  useEffect(() => {
    if (!hasLeft) return
    toast('더 이상 이 모임에 참여하고 있지 않아요')
    void navigate('/chats', { replace: true })
  }, [hasLeft, navigate])

  const handleLoadOlder = useCallback(() => void fetchNextPage(), [fetchNextPage])

  const handleRetry = () => {
    for (const query of queries) if (query.isError) void query.refetch()
  }

  // 전체보기와 사진 크게 보기는 주소의 state 로 열어요. 휴대폰의 뒤로 가기로도 닫히고, 채팅방 스크롤 위치도 그대로예요
  const handleOpenFull = (messageId: string) =>
    void navigate({ search: location.search }, { state: { fullMessageId: messageId } })
  const handleOpenPhoto = (photoId: string) =>
    void navigate({ search: location.search }, { state: { photoId } })
  const { fullMessageId, photoId } =
    (location.state as { fullMessageId?: string; photoId?: string } | null) ?? {}
  const fullMessage = rows?.find((row) => row.message.id === fullMessageId)?.message
  const photos = useMemo(() => collectPhotos(messages.data ?? []), [messages.data])
  const canLoadOlder =
    messages.hasNextPage && !messages.isFetching && !messages.isFetchNextPageError

  if (hasLeft) return null

  return (
    <>
      <ChatRoomHeader
        group={group.data}
        onBack={() => void navigate('/chats', { replace: true })}
      />
      <div className="bg-bg-secondary flex min-h-0 flex-1 flex-col">
        {/* TODO: 상단 약속 카드(채팅-03)는 여기 위에 떠요 */}
        {isLoading && showSkeleton && <MessageListSkeleton />}
        {isFailed && (
          <div className="flex flex-1 flex-col justify-center">
            <ErrorState onRetry={handleRetry} />
          </div>
        )}
        {rows && myId.data && group.data && (
          <MessageList
            key={groupId}
            rows={rows}
            myId={myId.data}
            hasOlder={messages.hasNextPage}
            isOlderError={messages.isFetchNextPageError && !messages.isFetchingNextPage}
            onLoadOlder={handleLoadOlder}
            onOpenFull={handleOpenFull}
            onOpenPhoto={handleOpenPhoto}
            onResend={handleResend}
          />
        )}
      </div>
      {/* 불러오는 중이나 실패했을 때도 바로 쓸 수 있어요 (2-2) */}
      <MessageInput key={groupId} groupId={groupId} />
      {fullMessage?.type === 'TEXT' && <FullMessage text={fullMessage.payload.text} />}
      {photoId && photos.some((p) => p.id === photoId) && (
        <PhotoViewer
          photos={photos}
          initialId={photoId}
          onLoadOlder={canLoadOlder ? handleLoadOlder : undefined}
        />
      )}
    </>
  )
}
