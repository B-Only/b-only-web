import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router'
import { Providers } from '@/app/Providers'
import { router } from '@/app/router'
import { Splash } from '@/app/Splash'
import { useAuthStore } from '@/features/auth/store'
import { setUnauthorizedHandler } from '@/shared/api/client'
import '@/shared/styles/index.css'

// 로그인이 풀리면(401) 로그아웃하고 로그인 화면으로
setUnauthorizedHandler(() => {
  useAuthStore.getState().logout()
  router.navigate('/login')
})

// 개발 모드 + VITE_USE_MOCK=true 일 때만 MSW 가짜 API 를 켜요. 배포 결과물에는 들어가지 않아요.
async function enableMocking() {
  if (!import.meta.env.DEV || import.meta.env.VITE_USE_MOCK !== 'true') return
  const { worker } = await import('@/mocks/browser')
  await worker.start({ onUnhandledFrame: 'bypass' }) // 가짜로 정의하지 않은 요청(지도 SDK 등)은 그대로 통과
}

enableMocking().then(() => {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <Providers>
        <RouterProvider router={router} />
        <Splash />
      </Providers>
    </StrictMode>,
  )
})
