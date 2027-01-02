import { useState } from 'react'
import { toast } from '@/shared/ui'

// TODO(질문): 새 모임 만들기(0-8) · 초대 코드 입력(0-6) 화면 주소를 C에게 받으면 이동으로 바꿔요
const MENU = ['새 모임 만들기', '초대받은 모임 참여하기']

/** 채팅 목록 [+] 메뉴 (2-1-1). 바깥을 누르면 닫혀요 */
export function AddGroupMenu() {
  const [isOpen, setIsOpen] = useState(false)
  const close = () => setIsOpen(false)

  const handleSelect = () => {
    close()
    toast('아직 준비 중인 기능이에요')
  }

  return (
    <div className="relative" onKeyDown={(e) => e.key === 'Escape' && close()}>
      <button
        type="button"
        aria-label="모임 추가"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((open) => !open)}
        className="flex size-11 items-center justify-center rounded-full active:bg-gray-100"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          aria-hidden
          className="size-6"
        >
          <path d="M12 4v16M4 12h16" />
        </svg>
      </button>
      {isOpen && (
        <>
          {/* 바깥을 누르면 뒤의 채팅방이 열리지 않고 메뉴만 닫혀요 */}
          <div aria-hidden onClick={close} className="fixed inset-0" />
          <ul className="bg-bg shadow-card absolute top-full right-2 rounded-xl py-1">
            {MENU.map((label) => (
              <li key={label}>
                <button
                  type="button"
                  onClick={handleSelect}
                  className="text-caption-1 flex h-11 w-full items-center px-3 pr-9 font-medium whitespace-nowrap active:bg-gray-50"
                >
                  {label}
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  )
}
