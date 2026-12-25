import { useRef, useState, type ChangeEvent } from 'react'
import { toast } from '@/shared/ui'
import { PHOTO_ACCEPT, pickPhotos } from '../lib/photos'

export interface AttachMenuProps {
  disabled: boolean
  onPickPhotos: (files: File[]) => void
}

/** [+] 첨부 (2-2-1). [사진]을 누르면 기기의 사진 선택 화면이 열리고, 고르면 바로 보내요 */
export function AttachMenu({ disabled, onPickPhotos }: AttachMenuProps) {
  const [isOpen, setIsOpen] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const close = () => setIsOpen(false)

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { files, hasInvalid } = pickPhotos([...(e.target.files ?? [])])
    e.target.value = '' // 같은 사진을 다시 골라도 알 수 있게 비워요
    if (hasInvalid) {
      toast('사진을 보내지 못했어요. 20MB 이하 JPG · PNG · HEIC만 보낼 수 있어요')
    }
    if (files.length > 0) onPickPhotos(files)
  }

  return (
    <div onKeyDown={(e) => e.key === 'Escape' && close()}>
      <button
        type="button"
        aria-label="첨부"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((open) => !open)}
        className="-my-1 flex size-11 shrink-0 items-center justify-center rounded-full active:bg-gray-100"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          aria-hidden
          className="size-6"
        >
          <path d="M12 4v16M4 12h16" />
        </svg>
      </button>
      {isOpen && (
        <>
          {/* 바깥을 누르면 메뉴만 닫혀요 */}
          <div aria-hidden onClick={close} className="fixed inset-0" />
          <button
            type="button"
            disabled={disabled}
            onClick={() => {
              close()
              inputRef.current?.click()
            }}
            className="text-caption-2 absolute bottom-full left-4 mb-2 flex flex-col items-center gap-1 text-gray-900 disabled:opacity-50"
          >
            <span className="bg-bg flex size-14 items-center justify-center rounded-2xl">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinejoin="round"
                aria-hidden
                className="size-6"
              >
                <rect x="4" y="4" width="16" height="16" rx="1.5" />
                <path d="m7.5 16 3-4 2.2 2.8 1.6-2 2.2 3.2z" fill="currentColor" strokeWidth="1" />
              </svg>
            </span>
            사진
          </button>
        </>
      )}
      <input
        ref={inputRef}
        type="file"
        accept={PHOTO_ACCEPT}
        multiple
        hidden
        aria-label="보낼 사진"
        onChange={handleChange}
      />
    </div>
  )
}
