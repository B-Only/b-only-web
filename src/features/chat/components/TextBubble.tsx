import { useEffect, useRef, useState } from 'react'
import { cn } from '@/shared/lib/cn'

export interface TextBubbleProps {
  text: string
  isMine: boolean
  onOpenFull: () => void
}

/** 글 말풍선. 12줄이 넘으면 12줄 + … + [전체보기] (P-채팅-08, 2-2-4) */
export function TextBubble({ text, isMine, onOpenFull }: TextBubbleProps) {
  const ref = useRef<HTMLParagraphElement>(null)
  const [isClamped, setIsClamped] = useState(false)

  // 줄 수는 화면 폭과 글꼴에 따라 달라서, 그려진 뒤에 넘쳤는지 재요
  useEffect(() => {
    const element = ref.current
    if (!element) return
    const observer = new ResizeObserver(() =>
      setIsClamped(element.scrollHeight > element.clientHeight + 1),
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [text])

  return (
    <div
      className={cn(
        'text-caption-1 rounded-xl px-3 py-1.5',
        isMine ? 'rounded-tr-none bg-gray-700 text-white' : 'bg-bg rounded-tl-none text-gray-900',
      )}
    >
      <p ref={ref} className="line-clamp-12 wrap-anywhere whitespace-pre-wrap">
        {text}
      </p>
      {isClamped && (
        // 글자는 작아도 누르는 영역은 44px (after)
        <button
          type="button"
          onClick={onOpenFull}
          className="relative mt-1.5 block font-medium after:absolute after:-inset-x-3 after:-inset-y-3.5"
        >
          전체보기
        </button>
      )}
    </div>
  )
}
