import { QueryClient } from '@tanstack/react-query'
import { ApiError } from './types'

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // 인터넷이 끊겨도 기다리지 않고 바로 실패로 처리해서 안내를 보여줘요. 다시 연결되면 새로 불러와요
      networkMode: 'always',
      refetchOnReconnect: true,
      staleTime: 30_000,
      // 4xx(권한·잘못된 요청)는 다시 시도해도 같은 결과라 재시도하지 않아요.
      retry: (failureCount, error) => {
        if (error instanceof ApiError && error.status && error.status < 500) return false
        return failureCount < 1
      },
      refetchOnWindowFocus: false,
    },
    mutations: { retry: false, networkMode: 'always' },
  },
})
