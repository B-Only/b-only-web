import { Spinner } from '@/shared/ui'
import { MyLocationIcon } from './icons'

/** [내 위치] 버튼. 지도 오른쪽 아래에 떠 있어요 (지도-01) */
export function MyLocationButton({ loading, onClick }: { loading?: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-label="내 위치"
      disabled={loading}
      onClick={onClick}
      className="bg-bg shadow-float relative flex size-10 items-center justify-center rounded-full text-gray-800 after:absolute after:-inset-1 disabled:text-gray-400"
    >
      {loading ? <Spinner /> : <MyLocationIcon className="size-6" />}
    </button>
  )
}
