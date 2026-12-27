import { QueryClientProvider } from '@tanstack/react-query'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import type { ReactNode } from 'react'
import { queryClient } from '@/shared/api/queryClient'

export function Providers({ children }: { children: ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>
      {children}
      {/* 개발 도구 버튼. 휴대폰 폭에서는 화면 버튼을 가려서 숨겨요 */}
      {import.meta.env.DEV && (
        <div className="max-sm:hidden">
          <ReactQueryDevtools buttonPosition="top-right" />
        </div>
      )}
    </QueryClientProvider>
  )
}
