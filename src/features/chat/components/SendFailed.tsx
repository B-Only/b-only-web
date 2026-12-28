import { Spinner } from '@/shared/ui'

/** 전송 실패 표시 (2-2 · 메시지 전송 실패). 시각 자리에 [다시 보내기] 아이콘과 빨간 ! */
export function SendFailed({
  isRetrying,
  onResend,
}: {
  isRetrying: boolean
  onResend: () => void
}) {
  return (
    <div className="mb-1.5 flex shrink-0 items-center gap-1.5">
      <button
        type="button"
        aria-label="다시 보내기"
        disabled={isRetrying}
        onClick={onResend}
        className="relative flex size-4 items-center justify-center text-gray-700 after:absolute after:-inset-3.5"
      >
        {isRetrying ? (
          // 공통 Spinner 의 기본 크기(20px)가 이겨서 타원으로 눌려요. ! 로 이 크기를 우선해요
          <Spinner className="size-4! shrink-0" />
        ) : (
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden
            className="size-4"
          >
            <path d="M20 11a8 8 0 0 0-14.3-4L4 9M4 4v5h5M4 13a8 8 0 0 0 14.3 4L20 15M20 20v-5h-5" />
          </svg>
        )}
      </button>
      <span className="bg-danger text-caption-2 flex size-4 items-center justify-center rounded-full font-bold text-white">
        <span aria-hidden>!</span>
        <span className="sr-only">보내지 못했어요</span>
      </span>
    </div>
  )
}
