import { useEffect, useRef } from 'react'
import { Spinner } from '@/shared/ui'
import type { MessageRow } from '../lib/groupMessages'
import { MessageItem } from './MessageItem'

export interface MessageListProps {
  rows: MessageRow[]
  myId: string
  hasOlder: boolean
  isOlderError: boolean
  onLoadOlder: () => void
  onOpenFull: (messageId: string) => void
  onOpenPhoto: (photoId: string) => void
  onResend: (messageId: string) => void
}

/** 메시지 목록. 맨 아래(최근)에서 시작하고, 위로 올리면 지난 메시지를 더 불러와요 */
export function MessageList({
  rows,
  myId,
  hasOlder,
  isOlderError,
  onLoadOlder,
  onOpenFull,
  onOpenPhoto,
  onResend,
}: MessageListProps) {
  const scrollRef = useRef<HTMLDivElement>(null)
  const topRef = useRef<HTMLDivElement>(null)

  // 맨 위 표시가 화면 가까이 오면 불러와요. rows 가 바뀔 때마다 다시 살펴서, 아직 위가 비어 있으면 이어서 받아요
  useEffect(() => {
    if (!hasOlder || isOlderError || !topRef.current) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) onLoadOlder()
      },
      { root: scrollRef.current, rootMargin: '200px 0px 0px' },
    )
    observer.observe(topRef.current)
    return () => observer.disconnect()
  }, [rows, hasOlder, isOlderError, onLoadOlder])

  // 위쪽을 보다가 메시지를 보내도 내 메시지가 보이게 맨 아래로 내려요
  const lastMessage = rows.at(-1)?.message
  const myLastId = lastMessage?.sender?.id === myId ? lastMessage.id : null
  useEffect(() => {
    if (myLastId) scrollRef.current?.scrollTo({ top: 0 }) // flex-col-reverse 라 0 이 맨 아래예요
  }, [myLastId])

  return (
    // flex-col-reverse : 스크롤이 맨 아래에서 시작하고, 위에 메시지가 붙어도 보던 위치가 그대로예요
    <div ref={scrollRef} className="flex min-h-0 flex-1 flex-col-reverse overflow-y-auto">
      {/* mb-auto : 메시지가 적을 때는 위에서부터 보여요 */}
      <div className="mb-auto pb-4">
        {hasOlder && (
          // overflow-anchor:none : 브라우저가 이 칸을 기준으로 스크롤을 맞추면 보던 메시지가 아래로 밀려요
          <div
            ref={topRef}
            className="flex h-11 items-center justify-center text-gray-500 [overflow-anchor:none]"
          >
            {isOlderError ? (
              <button type="button" onClick={onLoadOlder} className="text-caption-1 h-full px-4">
                다시 시도
              </button>
            ) : (
              <Spinner />
            )}
          </div>
        )}
        <ul>
          {rows.map((row) => (
            <MessageItem
              key={row.message.id}
              row={row}
              isMine={row.message.sender?.id === myId}
              onOpenFull={onOpenFull}
              onOpenPhoto={onOpenPhoto}
              onResend={onResend}
            />
          ))}
        </ul>
      </div>
    </div>
  )
}
