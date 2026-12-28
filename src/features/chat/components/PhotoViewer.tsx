import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { formatChatTime, formatPastDay } from '@/shared/lib/date'
import { failMessage } from '@/shared/lib/text'
import { Spinner, toast } from '@/shared/ui'
import type { RoomPhoto } from '../lib/photos'
import { savePhoto } from '../lib/savePhoto'

export interface PhotoViewerProps {
  photos: RoomPhoto[]
  initialId: string
  /** 더 오래된 메시지를 받을 수 있으면 넘겨요. 첫 사진에 닿으면 불러요 */
  onLoadOlder?: () => void
}

/** 사진 크게 보기 (2-2-2). 채팅방 사진을 시간순으로 좌우로 넘겨 봐요 */
export function PhotoViewer({ photos, initialId, onLoadOlder }: PhotoViewerProps) {
  const navigate = useNavigate()
  const scrollRef = useRef<HTMLDivElement>(null)
  const [currentId, setCurrentId] = useState(initialId)
  const [isSaving, setIsSaving] = useState(false)

  const index = Math.max(
    0,
    photos.findIndex((p) => p.id === currentId),
  )
  const photo = photos[index]

  // 처음 열 때, 그리고 앞에 더 오래된 사진이 붙었을 때 보던 사진 위치로 맞춰요
  useLayoutEffect(() => {
    const scroller = scrollRef.current
    if (scroller) scroller.scrollLeft = index * scroller.clientWidth
    // oxlint-disable-next-line react-hooks/exhaustive-deps -- 넘길 때(index)마다 맞추면 스크롤이 끊겨요
  }, [photos.length])

  useEffect(() => scrollRef.current?.focus(), []) // PC 에서 ← → 키로 넘길 수 있게

  // TODO(API): 지금은 메시지를 더 받아서 앞 사진을 찾아요. 앨범 API(채팅-04)가 나오면 그 목록으로 바꿔요
  useEffect(() => {
    if (index === 0) onLoadOlder?.()
  }, [index, onLoadOlder])

  const handleScroll = () => {
    const scroller = scrollRef.current
    if (!scroller) return
    const next = photos[Math.round(scroller.scrollLeft / scroller.clientWidth)]
    if (next) setCurrentId(next.id)
  }

  const handleSave = async () => {
    setIsSaving(true)
    try {
      if (await savePhoto(photo.url)) toast('사진을 저장했어요')
    } catch (error) {
      toast(failMessage('사진을 저장하지', error))
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="absolute inset-0 z-30 bg-gray-900 text-white">
      <div
        ref={scrollRef}
        tabIndex={0}
        aria-label="채팅방 사진"
        onScroll={handleScroll}
        className="flex size-full snap-x snap-mandatory [scrollbar-width:none] overflow-x-auto outline-none"
      >
        {photos.map((p) => (
          <div key={p.id} className="flex size-full shrink-0 snap-center snap-always items-center">
            <img src={p.url} alt="" loading="lazy" className="max-h-full w-full object-contain" />
          </div>
        ))}
      </div>
      <header className="absolute inset-x-0 top-0 flex items-center px-1 pt-[max(8px,env(safe-area-inset-top))]">
        <button
          type="button"
          aria-label="닫기"
          onClick={() => void navigate(-1)}
          className="flex size-11 shrink-0 items-center justify-center"
        >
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
        <div className="min-w-0">
          <p className="text-body-2 truncate font-semibold">{photo.senderName}</p>
          <p className="text-caption-1 text-gray-300">
            {formatPastDay(photo.createdAt)} {formatChatTime(photo.createdAt)}
          </p>
        </div>
      </header>
      <button
        type="button"
        aria-label="사진 저장"
        disabled={isSaving}
        onClick={() => void handleSave()}
        className="absolute bottom-[max(16px,env(safe-area-inset-bottom))] left-2 flex size-11 items-center justify-center"
      >
        {isSaving ? (
          <Spinner />
        ) : (
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden
            className="size-6"
          >
            <path d="M12 3v11M7.5 10l4.5 4.5 4.5-4.5M3 15v5h18v-5" />
          </svg>
        )}
      </button>
    </div>
  )
}
