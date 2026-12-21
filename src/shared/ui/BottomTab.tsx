import { NavLink } from 'react-router'
import { cn } from '@/shared/lib/cn'

// 하단 탭: 지도 / 채팅 / 모먼트 / 마이 (B 담당 공통 컴포넌트)
// TODO: 아이콘은 디자이너에게 SVG로 받아 shared/ui/icons 에 넣고 바꿔요.
const TABS = [
  { to: '/map', label: '지도', icon: '◎' },
  { to: '/chats', label: '채팅', icon: '◌' },
  { to: '/moments', label: '모먼트', icon: '◇' },
  { to: '/my', label: '마이', icon: '○' },
] as const

export function BottomTab() {
  return (
    <nav
      aria-label="하단 탭"
      className="border-line bg-bg z-30 grid shrink-0 grid-cols-4 border-t pb-[env(safe-area-inset-bottom)]"
    >
      {TABS.map((tab) => (
        <NavLink
          key={tab.to}
          to={tab.to}
          className={({ isActive }) =>
            cn(
              'text-caption flex h-14 flex-col items-center justify-center gap-0.5',
              isActive ? 'font-semibold text-gray-900' : 'text-gray-400',
            )
          }
        >
          <span aria-hidden className="text-lg leading-none">
            {tab.icon}
          </span>
          {tab.label}
        </NavLink>
      ))}
    </nav>
  )
}
