import { cn } from '@/shared/lib/cn'
import { formatChatDate, formatChatTime } from '@/shared/lib/date'
import { UNKNOWN_MEMBER } from '@/shared/lib/text'
import type { MessageRow } from '../lib/groupMessages'
import { photoId } from '../lib/photos'
import type { RoomMessage } from '../types'
import { PhotoGrid } from './PhotoGrid'
import { PlaceBubble } from './PlaceBubble'
import { SendFailed } from './SendFailed'
import { TextBubble } from './TextBubble'

export interface MessageItemProps {
  row: MessageRow
  isMine: boolean
  onOpenFull: (messageId: string) => void
  onOpenPhoto: (photoId: string) => void
  onResend: (messageId: string) => void
}

/** 메시지 한 줄 (2-2, 2-2-5). 사진 · 이름은 묶음의 처음, 시각은 묶음의 마지막에만 */
export function MessageItem({ row, isMine, onOpenFull, onOpenPhoto, onResend }: MessageItemProps) {
  const { message, showDate, isFirst, showTime } = row
  const { sender } = message

  return (
    <li>
      {showDate && (
        <p className="flex justify-center py-4">
          <span className="text-caption-2 rounded-full bg-gray-200 px-3 py-1 text-gray-600">
            {formatChatDate(message.createdAt)}
          </span>
        </p>
      )}
      {message.type === 'SYSTEM' ? (
        <p className="text-caption-2 px-4 py-2 text-center whitespace-pre-line text-gray-500">
          {message.payload.text}
        </p>
      ) : (
        <div
          className={cn(
            'flex px-4',
            // 같은 사람 4px, 다른 사람 10px (2-2-5). 날짜 알약 아래는 알약 간격만
            !showDate && (isFirst ? 'pt-2.5' : 'pt-1'),
            isMine && 'justify-end',
          )}
        >
          {!isMine && (
            <div className="mr-1.5 w-10 shrink-0">
              {isFirst && <Avatar url={sender?.hasLeft ? null : sender?.profileImageUrl} />}
            </div>
          )}
          <div className="min-w-0">
            {!isMine && isFirst && (
              <p className="text-caption-2 mb-0.5 text-gray-900">
                {(!sender?.hasLeft && sender?.name) || UNKNOWN_MEMBER}
              </p>
            )}
            <div className={cn('flex items-end gap-1.5', isMine && 'flex-row-reverse')}>
              <div className="max-w-60 min-w-0">
                <Bubble
                  message={message}
                  isMine={isMine}
                  onOpenFull={onOpenFull}
                  onOpenPhoto={onOpenPhoto}
                />
              </div>
              {message.sendState && (
                <SendFailed
                  isRetrying={message.sendState === 'retrying'}
                  onResend={() => onResend(message.id)}
                />
              )}
              {showTime && (
                <time
                  dateTime={message.createdAt}
                  className="text-caption-2 shrink-0 text-gray-500"
                >
                  {formatChatTime(message.createdAt)}
                </time>
              )}
            </div>
          </div>
        </div>
      )}
    </li>
  )
}

function Bubble({
  message,
  isMine,
  onOpenFull,
  onOpenPhoto,
}: {
  message: Exclude<RoomMessage, { type: 'SYSTEM' }>
  isMine: boolean
  onOpenFull: (messageId: string) => void
  onOpenPhoto: (photoId: string) => void
}) {
  const openFull = () => onOpenFull(message.id)

  switch (message.type) {
    case 'TEXT':
      return <TextBubble text={message.payload.text} isMine={isMine} onOpenFull={openFull} />
    case 'PLACE':
      return <PlaceBubble place={message.payload.place} isMine={isMine} />
    case 'IMAGE':
      return (
        <PhotoGrid
          urls={message.payload.imageUrls}
          isBlocked={!message.sender || !!message.sender.hasLeft}
          onOpen={message.sendState ? undefined : (i) => onOpenPhoto(photoId(message.id, i))}
        />
      )
    case 'MOMENT':
      // TODO(질문): 모먼트 공유 카드 모양을 PM · C 에게 받으면 바꿔요
      return <TextBubble text="모먼트" isMine={isMine} onOpenFull={openFull} />
  }
}

function Avatar({ url }: { url?: string | null }) {
  return (
    <span className="block size-10 overflow-hidden rounded-full bg-gray-300">
      {url ? (
        <img src={url} alt="" className="size-full object-cover" />
      ) : (
        <svg viewBox="0 0 40 40" fill="white" aria-hidden className="size-full">
          <circle cx="20" cy="18" r="7.5" />
          <ellipse cx="20" cy="39" rx="13" ry="11" />
        </svg>
      )}
    </span>
  )
}
