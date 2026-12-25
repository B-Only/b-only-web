import { useLayoutEffect, useRef, useState } from 'react'
import { cn } from '@/shared/lib/cn'
import { Spinner } from '@/shared/ui'
import { useSendMessage } from '../api/sendMessage'
import { AttachMenu } from './AttachMenu'

const MAX_MESSAGE_LENGTH = 1000 // P-채팅-07

/** 채팅방 아래 입력 바 (2-2, 2-2-3) */
export function MessageInput({ groupId }: { groupId: string }) {
  const [text, setText] = useState('')
  const inputRef = useRef<HTMLTextAreaElement>(null)
  // isPending 은 화면이 다시 그려진 뒤에 바뀌어서, 아주 빠르게 두 번 누르는 건 ref 로 막아요
  const isSendingRef = useRef(false)
  const { mutate, isPending } = useSendMessage(groupId)
  const canSend = text.trim() !== '' && !isPending

  // 줄 수에 맞춰 높이를 바꿔요. 5줄(max-h)부터는 칸 안에서 스크롤돼요
  useLayoutEffect(() => {
    const input = inputRef.current
    if (!input) return
    input.style.height = 'auto'
    input.style.height = `${input.scrollHeight}px`
  }, [text])

  const handleSend = () => {
    if (!canSend || isSendingRef.current) return
    isSendingRef.current = true
    // TODO(질문): 실패하면 입력칸을 비울지. 정책은 "입력 글 유지", 피그마는 빈칸이에요.
    //   지금은 글이 실패한 말풍선에 남으니 비워요 (PM)
    mutate(
      { content: { type: 'TEXT', text: text.slice(0, MAX_MESSAGE_LENGTH) } },
      {
        onSettled: () => {
          isSendingRef.current = false
          setText('')
        },
      },
    )
  }

  // 쓰던 글은 지우지 않아요
  const handlePickPhotos = (files: File[]) => {
    if (isSendingRef.current) return
    isSendingRef.current = true
    mutate(
      { content: { type: 'IMAGE', files } },
      {
        onSettled: () => {
          isSendingRef.current = false
        },
      },
    )
  }

  return (
    <div className="border-line bg-bg relative flex shrink-0 items-end gap-1 border-t pt-2.5 pr-3 pb-[max(10px,env(safe-area-inset-bottom))] pl-1">
      <AttachMenu disabled={isPending} onPickPhotos={handlePickPhotos} />
      <div className="flex min-w-0 flex-1 items-end gap-2 rounded-[18px] bg-gray-100 pr-1.5 pl-3">
        <textarea
          ref={inputRef}
          rows={1}
          value={text}
          // 1,000자가 넘으면 더 입력되지 않고, 붙여넣으면 앞 1,000자만 들어가요
          maxLength={MAX_MESSAGE_LENGTH}
          readOnly={isPending}
          onChange={(e) => setText(e.target.value)}
          placeholder="메시지를 보내보세요"
          aria-label="메시지"
          // 아이폰은 글자가 16px보다 작은 입력칸을 누르면 화면을 확대해서, 아이폰에서만 16px로 키워요
          className="text-body-3 supports-[-webkit-touch-callout:none]:text-body-1 my-2 max-h-[5lh] min-w-0 flex-1 resize-none outline-none placeholder:text-gray-500"
        />
        <button
          type="button"
          aria-label="보내기"
          disabled={!canSend}
          // 버튼을 눌러도 입력칸 포커스가 남아서 키보드가 닫히지 않아요
          onPointerDown={(e) => e.preventDefault()}
          onMouseDown={(e) => e.preventDefault()}
          onClick={handleSend}
          className={cn(
            'relative my-[5px] flex size-6 shrink-0 items-center justify-center after:absolute after:-inset-2.5',
            text.trim() === '' ? 'text-gray-400' : 'text-gray-900',
          )}
        >
          {isPending ? (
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
              <circle cx="12" cy="12" r="10" />
              <path d="M12 17V7.5M8 11l4-4 4 4" />
            </svg>
          )}
        </button>
      </div>
    </div>
  )
}
