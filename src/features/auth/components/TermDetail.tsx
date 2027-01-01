// '>'를 누르면 나오는 상세 화면
import { Navigate, useNavigate, useParams } from 'react-router'
import { useTermsQuery } from '@/features/auth/api/terms'
import { cn } from '@/shared/lib/cn'
import { useDelayedFlag } from '@/shared/lib/useDelayedFlag'
import { ErrorState, Skeleton } from '@/shared/ui'
import { SignupHeader } from './SignupHeader'

/** 약관 상세. 가입-03 · 피그마 0-3-1 ~ 3 */
export function TermDetail() {
  const navigate = useNavigate()
  const { type } = useParams()
  const { data: terms, isPending, isError, isFetching, refetch } = useTermsQuery()
  const showSkeleton = useDelayedFlag(isPending)
  const term = terms?.find((t) => t.type === type)

  // 없는 약관 주소
  if (terms && !term?.content) return <Navigate to="/signup" replace />

  return (
    <>
      <SignupHeader title={term?.title} onBack={() => navigate(-1)} />

      <div className="min-h-0 flex-1 overflow-y-auto px-5 pt-4">
        {showSkeleton && (
          <div className="flex flex-col gap-3">
            <Skeleton className="h-5 w-1/3" />
            <Skeleton className="h-32" />
            <Skeleton className="h-5 w-1/3" />
            <Skeleton className="h-32" />
          </div>
        )}

        {isError && <ErrorState retrying={isFetching} onRetry={() => refetch()} />}

        {term?.content?.split('\n').map((line, i) => (
          <p
            key={i}
            className={cn(
              'text-body-3 min-h-lh',
              // 조항 제목만 굵게
              /^제\d+조/.test(line) ? 'font-bold' : 'text-text-secondary',
            )}
          >
            {line}
          </p>
        ))}
      </div>
    </>
  )
}
