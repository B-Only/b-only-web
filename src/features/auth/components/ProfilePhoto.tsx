// 동그란 사진과 카메라 버튼
import { useRef, useState, type ChangeEvent } from 'react'
import { PhotoCropper, toast } from '@/shared/ui'

const MAX_SIZE = 20 * 1024 * 1024

export interface ProfilePhotoProps {
  /** 버튼 설명 (화면 낭독기용) */
  label?: string
  /** 고른 사진 주소. 없으면 기본 그림 */
  photoUrl: string | null
  /** null이면 기본 이미지로 변경 */
  onChange: (photo: Blob | null) => void
}

/** 프로필 사진 선택. 가입-04 · 피그마 0-4 */
export function ProfilePhoto({
  label = '프로필 사진 선택',
  photoUrl,
  onChange,
}: ProfilePhotoProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  /** 위치 조정 중인 사진 */
  const [cropSrc, setCropSrc] = useState<string | null>(null)

  const handleSelect = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    // 같은 사진을 다시 골라도 동작하도록 초기화
    e.target.value = ''
    if (!file) return
    if (file.size > MAX_SIZE) {
      toast('20MB 이하 사진만 올릴 수 있어요')
      return
    }
    setCropSrc(URL.createObjectURL(file))
  }

  const closeCropper = () => {
    if (cropSrc) URL.revokeObjectURL(cropSrc)
    setCropSrc(null)
  }

  return (
    <div className="flex flex-col items-center">
      <button
        type="button"
        aria-label={label}
        onClick={() => inputRef.current?.click()}
        className="relative size-24"
      >
        {photoUrl ? (
          <img src={photoUrl} alt="" className="size-full rounded-full object-cover" />
        ) : (
          <svg viewBox="0 0 96 96" aria-hidden className="size-full rounded-full">
            <rect width="96" height="96" className="fill-gray-300" />
            <circle cx="48" cy="44" r="18" fill="white" />
            <ellipse cx="48" cy="92" rx="32" ry="24" fill="white" />
          </svg>
        )}
        <span className="absolute right-0 bottom-0 flex size-8 items-center justify-center rounded-full bg-white">
          <svg viewBox="0 0 24 24" aria-hidden className="size-5 fill-gray-900">
            <path
              fillRule="evenodd"
              d="M9 4h6l1.5 2.5H20a1.5 1.5 0 0 1 1.5 1.5v10.5A1.5 1.5 0 0 1 20 20H4a1.5 1.5 0 0 1-1.5-1.5V8A1.5 1.5 0 0 1 4 6.5h3.5L9 4Zm3 5a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z"
            />
          </svg>
        </span>
      </button>

      {/* JPG · PNG만. 아이폰 HEIC는 고를 때 JPG로 바뀜 */}
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png"
        hidden
        onChange={handleSelect}
      />

      {photoUrl && (
        <button
          type="button"
          onClick={() => onChange(null)}
          className="text-caption-1 text-text-tertiary h-11 px-3"
        >
          기본 이미지로 변경
        </button>
      )}

      {cropSrc && (
        <PhotoCropper
          src={cropSrc}
          onCancel={closeCropper}
          onDone={(photo) => {
            onChange(photo)
            closeCropper()
          }}
        />
      )}
    </div>
  )
}
