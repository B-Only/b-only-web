import { Spinner } from '@/shared/ui'

/** [내 위치] 버튼. 지도 오른쪽 아래에 떠 있어요 (지도-01) */
export function MyLocationButton({ loading, onClick }: { loading?: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-label="내 위치"
      disabled={loading}
      onClick={onClick}
      className="bg-bg shadow-float flex size-11 items-center justify-center rounded-full text-gray-800 disabled:text-gray-400"
    >
      {loading ? (
        <Spinner />
      ) : (
        <svg
          viewBox="0 0 24 24"
          className="size-6"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v3M12 19v3M2 12h3M19 12h3" strokeLinecap="round" />
        </svg>
      )}
    </button>
  )
}
