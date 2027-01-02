import axios, { AxiosError } from 'axios'
import { tokenStorage } from '@/shared/lib/token'
import { ApiError, NETWORK_ERROR, TIMEOUT_ERROR, type ApiResponse } from './types'

/** API 기본 주소. 비어 있으면 같은 주소의 /api 를 써요 (MSW 가짜 API도 여기로 받아요). */
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api'

/**
 * 앱 전체에서 쓰는 axios 인스턴스는 이것 하나예요.
 * 컴포넌트에서 axios 를 직접 부르지 말고, features/<기능>/api 에서 api.get/post 를 써요.
 */
const client = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10_000, // 공통-03: 10초가 넘으면 실패
})

// 요청마다 토큰 붙이기
client.interceptors.request.use((config) => {
  const token = tokenStorage.get()
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// 로그인이 풀렸을 때(401) 할 일. 로그인 담당(C)이 앱 시작 때 등록해요.
let onUnauthorized: () => void = () => {}
export const setUnauthorizedHandler = (handler: () => void) => {
  onUnauthorized = handler
}

function toApiError(error: unknown): ApiError {
  if (error instanceof AxiosError) {
    if (error.code === 'ECONNABORTED')
      return new ApiError(TIMEOUT_ERROR, '잠시 후 다시 시도해 주세요')
    if (!error.response) return new ApiError(NETWORK_ERROR, '인터넷 연결을 확인해 주세요')

    const body = error.response.data as Partial<ApiResponse<unknown>> | undefined
    return new ApiError(
      body?.code ?? `HTTP_${error.response.status}`,
      body?.message ?? '잠시 후 다시 시도해 주세요',
      error.response.status,
    )
  }
  return new ApiError('UNKNOWN', '잠시 후 다시 시도해 주세요')
}

/**
 * 응답에서 result 만 꺼내 주는 함수들.
 * isSuccess 가 false 거나 HTTP 오류면 ApiError 를 던져요.
 */
async function request<T>(promise: Promise<{ data: ApiResponse<T> }>): Promise<T> {
  try {
    const { data } = await promise
    if (!data.isSuccess) throw new ApiError(data.code, data.message)
    return data.result
  } catch (error) {
    if (error instanceof ApiError) throw error
    const apiError = toApiError(error)
    if (apiError.status === 401) onUnauthorized()
    throw apiError
  }
}

export const api = {
  get: <T>(url: string, params?: object) => request<T>(client.get(url, { params })),
  post: <T>(url: string, body?: unknown, headers?: Record<string, string>) =>
    request<T>(client.post(url, body, { headers })),
  patch: <T>(url: string, body?: unknown) => request<T>(client.patch(url, body)),
  put: <T>(url: string, body?: unknown) => request<T>(client.put(url, body)),
  delete: <T>(url: string) => request<T>(client.delete(url)),
}
