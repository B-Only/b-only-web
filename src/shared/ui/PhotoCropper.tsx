// 사진 위치 조정 화면
import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { Overlay } from '@/shared/ui/Overlay'
import { toast } from '@/shared/ui/toast'

/** 잘라낸 사진 크기 (px) */
const OUTPUT_SIZE = 512

const clamp = (value: number, max: number) => Math.min(max, Math.max(-max, value))

export interface PhotoCropperProps {
  /** 고른 사진 주소 */
  src: string
  onCancel: () => void
  onDone: (photo: Blob) => void
}

/** 사진 위치 조정. 프로필 · 모임 사진 공통 · 피그마 0-4-6 */
export function PhotoCropper({ src, onCancel, onDone }: PhotoCropperProps) {
  const imageRef = useRef<HTMLImageElement>(null)
  const circleRef = useRef<HTMLDivElement>(null)
  const dragStart = useRef<{ x: number; y: number } | null>(null)
  /** 원 지름. 화면 너비에 따라 바뀜 */
  const [diameter, setDiameter] = useState(0)
  /** 원 지름을 1로 봤을 때 사진 크기 */
  const [ratio, setRatio] = useState<{ width: number; height: number } | null>(null)
  /** 가운데에서 움직인 거리. 원 지름을 1로 계산 */
  const [offset, setOffset] = useState({ x: 0, y: 0 })

  useEffect(() => {
    const circle = circleRef.current
    if (!circle) return
    const observer = new ResizeObserver(() => setDiameter(circle.clientWidth))
    observer.observe(circle)
    return () => observer.disconnect()
  }, [])

  // 짧은 쪽을 원에 맞춤
  const handleLoad = () => {
    const image = imageRef.current
    if (!image) return
    const short = Math.min(image.naturalWidth, image.naturalHeight)
    setRatio({ width: image.naturalWidth / short, height: image.naturalHeight / short })
  }

  const handleError = () => {
    toast('사진을 불러오지 못했어요. 다른 사진을 골라 주세요')
    onCancel()
  }

  const handlePointerDown = (e: PointerEvent) => {
    if (!diameter) return
    e.currentTarget.setPointerCapture(e.pointerId)
    dragStart.current = {
      x: e.clientX / diameter - offset.x,
      y: e.clientY / diameter - offset.y,
    }
  }

  // 원 밖으로 빈 곳이 생기지 않는 범위까지만 이동
  const handlePointerMove = (e: PointerEvent) => {
    if (!dragStart.current || !ratio) return
    setOffset({
      x: clamp(e.clientX / diameter - dragStart.current.x, (ratio.width - 1) / 2),
      y: clamp(e.clientY / diameter - dragStart.current.y, (ratio.height - 1) / 2),
    })
  }

  const handlePointerUp = () => {
    dragStart.current = null
  }

  const handleDone = () => {
    const image = imageRef.current
    const context = document.createElement('canvas').getContext('2d')
    if (!image || !ratio || !context) return

    const short = Math.min(image.naturalWidth, image.naturalHeight)
    const canvas = context.canvas
    canvas.width = OUTPUT_SIZE
    canvas.height = OUTPUT_SIZE
    // 투명한 PNG 배경
    context.fillStyle = 'white'
    context.fillRect(0, 0, OUTPUT_SIZE, OUTPUT_SIZE)
    context.drawImage(
      image,
      ((ratio.width - 1) / 2 - offset.x) * short,
      ((ratio.height - 1) / 2 - offset.y) * short,
      short,
      short,
      0,
      0,
      OUTPUT_SIZE,
      OUTPUT_SIZE,
    )
    canvas.toBlob((blob) => (blob ? onDone(blob) : handleError()), 'image/jpeg', 0.9)
  }

  // 안전 영역은 기기마다 달라 임의값 사용
  return (
    <Overlay>
      <div
        role="dialog"
        aria-modal
        aria-label="사진 위치 조정"
        className="absolute inset-0 flex flex-col overflow-hidden bg-black pt-[env(safe-area-inset-top)] text-white"
      >
        <div className="text-body-2 z-10 flex h-11 shrink-0 items-center justify-between px-2">
          <button type="button" onClick={onCancel} className="h-11 px-3">
            취소
          </button>
          <button
            type="button"
            disabled={!ratio}
            onClick={handleDone}
            className="h-11 px-3 font-semibold disabled:opacity-40"
          >
            완료
          </button>
        </div>

        <div
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="relative flex min-h-0 flex-1 cursor-move touch-none items-center justify-center"
        >
          <img
            ref={imageRef}
            src={src}
            alt=""
            draggable={false}
            onLoad={handleLoad}
            onError={handleError}
            className="absolute max-w-none select-none"
            style={
              ratio
                ? {
                    width: ratio.width * diameter,
                    height: ratio.height * diameter,
                    transform: `translate(${offset.x * diameter}px, ${offset.y * diameter}px)`,
                  }
                : { visibility: 'hidden' }
            }
          />
          {/* 원 바깥을 어둡게. 화면을 다 덮는 그림자라 임의값 사용 */}
          <div
            ref={circleRef}
            className="pointer-events-none relative aspect-square w-5/6 rounded-full shadow-[0_0_0_100vmax_rgb(0_0_0/0.6)]"
          />
        </div>

        <p className="text-body-3 z-10 shrink-0 pt-4 pb-20 text-center text-white/70">
          사진을 움직여 위치를 맞춰 주세요
        </p>
      </div>
    </Overlay>
  )
}
