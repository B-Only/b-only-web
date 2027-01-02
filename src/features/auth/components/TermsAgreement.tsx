// 약관 동의 화면
import { useNavigate } from 'react-router'
import { useTermsQuery } from '@/features/auth/api/terms'
import { useSignupStore } from '@/features/auth/signupStore'
import { signupTokenStorage } from '@/features/auth/store'
import { useDelayedFlag } from '@/shared/lib/useDelayedFlag'
import { Button, ErrorState, Skeleton } from '@/shared/ui'
import { SignupHeader } from '@/features/auth/components/SignupHeader'
import { TermCheckbox } from '@/features/auth/components/TermCheckbox'

/** 약관 동의. 가입-03 · 피그마 0-3 */
export function TermsAgreement() {
  const navigate = useNavigate()
  const { data: terms, isPending, isError, isFetching, refetch } = useTermsQuery()
  const showSkeleton = useDelayedFlag(isPending)
  const { agreedTermIds, setAgreedTermIds } = useSignupStore()

  const isAgreed = (termId: number) => agreedTermIds.includes(termId)
  const isAllAgreed = terms?.every((t) => isAgreed(t.termId)) ?? false
  const canGoNext = terms?.every((t) => !t.required || isAgreed(t.termId)) ?? false

  // 뒤로 가면 카카오 로그인부터 다시 시작
  const handleBack = () => {
    signupTokenStorage.clear()
    setAgreedTermIds([])
    navigate('/login', { replace: true, state: { startAtLast: true } })
  }

  const handleToggleAll = () =>
    setAgreedTermIds(isAllAgreed || !terms ? [] : terms.map((t) => t.termId))

  const handleToggle = (termId: number) =>
    setAgreedTermIds(
      isAgreed(termId) ? agreedTermIds.filter((id) => id !== termId) : [...agreedTermIds, termId],
    )

  return (
    <>
      <SignupHeader onBack={handleBack} />

      <div className="min-h-0 flex-1 overflow-y-auto px-5 pt-3">
        <h1 className="text-title-2 whitespace-pre-line">
          {'비온리를 시작하려면\n동의가 필요해요'}
        </h1>

        {showSkeleton && (
          <div className="mt-8 flex flex-col gap-4">
            <Skeleton className="h-14" />
            <Skeleton className="h-6 w-2/3" />
            <Skeleton className="h-6 w-2/3" />
            <Skeleton className="h-6 w-2/3" />
            <Skeleton className="h-6 w-2/3" />
          </div>
        )}

        {isError && <ErrorState retrying={isFetching} onRetry={() => refetch()} />}

        {terms && (
          <>
            <TermCheckbox
              checked={isAllAgreed}
              onChange={handleToggleAll}
              className="rounded-button text-body-2 mt-8 h-14 bg-gray-100 px-3 font-semibold"
            >
              약관 모두 동의하기
            </TermCheckbox>

            <p className="text-caption-1 text-text-tertiary mt-5">B-Only</p>
            <ul>
              {terms.map((term) => (
                <li key={term.termId} className="flex h-10 items-center">
                  <TermCheckbox
                    checked={isAgreed(term.termId)}
                    onChange={() => handleToggle(term.termId)}
                    className="text-body-3 h-full flex-1"
                  >
                    [{term.required ? '필수' : '선택'}] {term.title}
                  </TermCheckbox>
                  {term.content && (
                    <button
                      type="button"
                      aria-label={`${term.title} 자세히 보기`}
                      onClick={() => navigate(`/signup/terms/${term.type}`)}
                      className="text-text-tertiary flex size-10 items-center justify-end"
                    >
                      <svg viewBox="0 0 24 24" fill="none" aria-hidden className="size-5">
                        <path
                          d="M10 7l5 5-5 5"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </button>
                  )}
                </li>
              ))}
            </ul>
          </>
        )}
      </div>

      <div className="shrink-0 px-6 pt-3">
        <Button fullWidth disabled={!canGoNext} onClick={() => navigate('/signup/profile')}>
          다음
        </Button>
      </div>
    </>
  )
}
