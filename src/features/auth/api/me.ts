import { useQuery } from '@tanstack/react-query'
import { api } from '@/shared/api/client'
import { queryKeys } from '@/shared/api/queryKeys'
import type { User } from '@/shared/types'

const getMe = () => api.get<User>('/users/me')

/** 내 정보 */
export const useMeQuery = () => useQuery({ queryKey: queryKeys.me(), queryFn: getMe })
