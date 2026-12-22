import type { ReactNode } from 'react'
import { NavLink } from 'react-router'
import { cn } from '@/shared/lib/cn'

// 하단 탭: 지도 / 채팅 / 모먼트 / 마이 (B 담당 공통 컴포넌트)
// 아이콘은 피그마 MVP 와이어프레임을 보고 그린 임시 아이콘이에요.
// TODO: 디자이너에게 SVG로 받으면 바꿔요.
const TABS: { to: string; label: string; icon: ReactNode }[] = [
  {
    to: '/map',
    label: '지도',
    icon: <path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3V6ZM9 3v15M15 6v15" />,
  },
  {
    to: '/chats',
    label: '채팅',
    icon: <path d="M7.9 20A9 9 0 1 0 4 16.1L3 21l4.9-1Z" />,
  },
  {
    to: '/moments',
    label: '모먼트',
    icon: (
      <>
        <circle cx="12" cy="12" r="3" />
        <path d="M6.8 20.5c.8-2.1 2.8-3 5.2-3s4.4.9 5.2 3" />
        <path d="M6 10.6A3 3 0 1 1 10.3 6.7M18 10.6A3 3 0 1 0 13.7 6.7" />
        <path d="M3 17.5c.3-1.5 1.4-2.4 3.2-2.5M21 17.5c-.3-1.5-1.4-2.4-3.2-2.5" />
      </>
    ),
  },
  {
    to: '/my',
    label: '마이',
    icon: (
      <>
        <circle cx="12" cy="12" r="9" />
        <circle cx="12" cy="11" r="3" />
        <path d="M6.5 19c1.2-1.7 3.2-2.5 5.5-2.5s4.3.8 5.5 2.5" />
      </>
    ),
  },
]

/** 화면 위에 떠 있어요 (피그마 1-1). 탭이 차지하는 높이는 --bottom-tab-space (app/layouts.tsx) */
export function BottomTab() {
  return (
    <nav
      aria-label="하단 탭"
      className="bg-bg/90 shadow-float absolute inset-x-6 bottom-[max(22px,env(safe-area-inset-bottom))] z-30 grid h-[46px] grid-cols-4 rounded-full px-3"
    >
      {TABS.map((tab) => (
        <NavLink
          key={tab.to}
          to={tab.to}
          aria-label={tab.label}
          className={({ isActive }) =>
            cn('flex items-center justify-center', isActive ? 'text-gray-900' : 'text-gray-500')
          }
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden
            className="size-[22px]"
          >
            {tab.icon}
          </svg>
        </NavLink>
      ))}
    </nav>
  )
}
