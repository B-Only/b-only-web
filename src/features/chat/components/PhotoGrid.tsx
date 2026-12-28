import { cn } from '@/shared/lib/cn'

export interface PhotoGridProps {
  urls: string[]
  isBlocked: boolean // 나간 멤버의 사진 : 회색 칸 + 금지 아이콘, 눌러도 안 열려요 (2-2-1-4)
  onOpen?: (index: number) => void // 없으면 누를 수 없어요 (보내지 못한 사진)
}

/** 사진 묶음 (2-2-1-2). 1장은 크게, 2장은 나란히, 3장부터 한 줄에 3장 */
export function PhotoGrid({ urls, isBlocked, onOpen }: PhotoGridProps) {
  return (
    <div
      className={cn(
        'grid w-50 gap-1',
        urls.length === 2 && 'grid-cols-2',
        urls.length > 2 && 'grid-cols-3',
      )}
    >
      {urls.map((url, i) =>
        isBlocked ? (
          <span
            key={i}
            role="img"
            aria-label="볼 수 없는 사진"
            className="flex aspect-square items-center justify-center rounded bg-gray-200 text-gray-600"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden
              className="size-5"
            >
              <circle cx="12" cy="12" r="9" />
              <path d="m5.6 5.6 12.8 12.8" />
            </svg>
          </span>
        ) : (
          <button
            key={i}
            type="button"
            aria-label={`사진 ${i + 1} 크게 보기`}
            disabled={!onOpen}
            onClick={() => onOpen?.(i)}
            className="aspect-square overflow-hidden rounded bg-gray-200"
          >
            <img src={url} alt="" loading="lazy" className="size-full object-cover" />
          </button>
        ),
      )}
    </div>
  )
}
