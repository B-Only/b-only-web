import type { ReactNode } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router'
import { useAuthStore } from '@/features/auth/store'
import { BottomTab, Toaster } from '@/shared/ui'
import { OVERLAY_ROOT_ID } from '@/shared/ui/Overlay'

/**
 * 모바일 화면 틀. 넓은 화면에서는 가운데 모바일 폭으로 보여줘요 (P-예외-05).
 * 폭은 shared/styles/index.css 의 --container-app 하나로 정해요.
 * 바텀시트·모달·토스트는 이 틀 안에서 absolute 로 떠요.
 */
function AppFrame({ children }: { children: ReactNode }) {
  return (
    <div className="bg-bg shadow-card max-w-app relative mx-auto flex h-dvh w-full flex-col overflow-hidden">
      {children}
      {/* 바텀시트·모달이 뜨는 고정 레이어 (shared/ui/Overlay) */}
      <div
        id={OVERLAY_ROOT_ID}
        className="pointer-events-none absolute inset-0 z-40 [&>*]:pointer-events-auto"
      />
      <Toaster />
    </div>
  )
}

/**
 * 하단 탭이 있는 화면 (지도 · 채팅 목록 · 모먼트 · 마이)
 * 탭이 화면 위에 떠 있어서, 마지막 내용이 가려지지 않게 아래를 --bottom-tab-space 만큼 비워 둬요.
 * 지도처럼 탭 뒤까지 꽉 채울 화면은 바깥을 absolute inset-0 으로 잡아요.
 */
export function TabLayout() {
  return (
    <AppFrame>
      <main className="relative min-h-0 flex-1 overflow-y-auto pb-(--bottom-tab-space) [--bottom-tab-space:calc(max(22px,env(safe-area-inset-bottom))+58px)]">
        <Outlet />
      </main>
      <BottomTab />
    </AppFrame>
  )
}

/** 하단 탭이 없는 화면 (채팅방, 상세, 가입 등) */
export function PlainLayout() {
  return (
    <AppFrame>
      <main className="relative flex min-h-0 flex-1 flex-col overflow-y-auto">
        <Outlet />
      </main>
    </AppFrame>
  )
}

/** 로그인해야 들어갈 수 있는 화면 보호 (C 담당). 개발 중에는 MSW 모드에서 통과시켜요. */
export function RequireAuth() {
  const isLoggedIn = useAuthStore((s) => s.isLoggedIn)
  const location = useLocation()
  const bypass = import.meta.env.DEV && import.meta.env.VITE_USE_MOCK === 'true'

  if (!isLoggedIn && !bypass) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }
  return <Outlet />
}
