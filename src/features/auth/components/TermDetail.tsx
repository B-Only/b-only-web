import { Navigate, useNavigate, useParams } from 'react-router'
import { useTermsQuery } from '@/features/auth/api/terms'
import { cn } from '@/shared/lib/cn'
import { formatEffectiveDay } from '@/shared/lib/date'
import { useDelayedFlag } from '@/shared/lib/useDelayedFlag'
import { ErrorState, Skeleton } from '@/shared/ui'
import { SignupHeader } from '@/features/auth/components/SignupHeader'

/** 목록 제목(알림 받기)과 상세 제목이 다름 */
const MARKETING_TITLE = '이벤트 · 혜택 알림 수신 동의'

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
      <SignupHeader
        title={term?.type === 'MARKETING' ? MARKETING_TITLE : term?.title}
        onBack={() => navigate(-1)}
      />

      {term && (
        <div className="text-caption-1 text-text-tertiary border-line flex h-11 shrink-0 items-center gap-1.5 border-y px-4">
          <span
            className={cn(
              'rounded px-2 py-0.5 font-semibold',
              term.required ? 'bg-warning/15 text-warning' : 'bg-gray-100 text-gray-600',
            )}
          >
            {term.required ? '필수' : '선택'}
          </span>
          시행일 {formatEffectiveDay(term.effectiveAt)} · 버전 {term.version}
        </div>
      )}

      <div className="min-h-0 flex-1 overflow-y-auto px-6 pt-3">
        {showSkeleton && (
          <div className="flex flex-col gap-3">
            <Skeleton className="h-5 w-1/3" />
            <Skeleton className="h-32" />
            <Skeleton className="h-5 w-1/3" />
            <Skeleton className="h-32" />
          </div>
        )}

        {isError && <ErrorState retrying={isFetching} onRetry={() => refetch()} />}

        {/* 빈 줄로 나눈 묶음. 두 줄 이상이면 첫 줄이 제목 */}
        {term?.content?.split('\n\n').map((block) => {
          const [first, ...rest] = block.split('\n')
          const hasTitle = rest.length > 0
          return (
            <section
              key={first}
              className="text-body-3 text-text-secondary mb-5.25 leading-5.25 whitespace-pre-line"
            >
              {hasTitle && <h2 className="text-text-primary font-bold">{first}</h2>}
              <p>{hasTitle ? rest.join('\n') : first}</p>
            </section>
          )
        })}
      </div>
    </>
  )
}
