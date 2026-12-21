/**
 * 백엔드 공통 응답 형식 (UMC ApiResponse 기준, 백엔드와 확정 필요)
 *
 * { "isSuccess": true, "code": "COMMON200", "message": "성공", "result": { ... } }
 */
export interface ApiResponse<T> {
  isSuccess: boolean
  code: string
  message: string
  result: T
}

/** API 실패를 나타내는 에러. 화면에서는 code 를 보고 분기해요. */
export class ApiError extends Error {
  readonly code: string
  readonly status?: number

  constructor(code: string, message: string, status?: number) {
    super(message)
    this.name = 'ApiError'
    this.code = code
    this.status = status
  }
}

/** 네트워크가 끊겼거나 10초 안에 응답이 없을 때의 code */
export const NETWORK_ERROR = 'NETWORK_ERROR'
export const TIMEOUT_ERROR = 'TIMEOUT_ERROR'
