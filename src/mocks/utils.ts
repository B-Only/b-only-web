import { HttpResponse } from 'msw'
import { API_BASE_URL } from '@/shared/api/client'

/** 가짜 API 주소. 실제 API 와 같은 기본 주소를 써요. apiUrl('/me') → /api/me */
export const apiUrl = (path: string) => `${API_BASE_URL}${path}`

/** 백엔드 공통 응답 형식(ApiResponse)으로 성공 응답 만들기 */
export const ok = <T>(result: T) =>
  HttpResponse.json({ isSuccess: true, code: 'COMMON200', message: '성공', result })

/** 실패 응답 만들기. fail('APPOINTMENT4001', '이미 약속이 있어요', 409) */
export const fail = (code: string, message: string, status = 400) =>
  HttpResponse.json({ isSuccess: false, code, message, result: null }, { status })
