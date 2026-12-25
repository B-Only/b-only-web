import { ApiError } from '@/shared/api/types'

// TODO(API): 내가 빠진 방 · 삭제된 방의 오류 코드가 정해지면 status 대신 code 로 확인해요
export const isNotMember = (error: unknown) =>
  error instanceof ApiError && (error.status === 403 || error.status === 404)
