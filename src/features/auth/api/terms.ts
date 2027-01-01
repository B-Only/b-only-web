import { useQuery } from '@tanstack/react-query'
import { api } from '@/shared/api/client'
import { queryKeys } from '@/shared/api/queryKeys'

export type TermType = 'AGE_14' | 'SERVICE' | 'PRIVACY' | 'MARKETING'

export interface Term {
  termId: number
  type: TermType
  title: string
  /** 상세 내용. 없으면 상세 화면 없음 */
  content: string | null
  version: string
  required: boolean
  effectiveAt: string
}

const getTerms = () => api.get<Term[]>('/terms')

/** 최신 약관 목록 */
export const useTermsQuery = () => useQuery({ queryKey: queryKeys.terms(), queryFn: getTerms })
