import { useState } from 'react'
import { cn } from '@/shared/lib/cn'
import { Button, Spinner } from '@/shared/ui'
import { DaysArt, MapArt, MomentArt } from '@/features/auth/components/ServiceIntroArts'

const STEPS = [
  { subtitle: '같이 가고 싶은 곳은', title: '우리만의 지도에 함께 담아요', Art: MapArt },
  { subtitle: '약속 날짜는', title: '각자 되는 날만 고르면\n알아서 정해져요', Art: DaysArt },
  { subtitle: '함께한 순간은', title: '한 장씩 모아\n모먼트로 남겨요', Art: MomentArt },
]
const LAST_STEP = STEPS.length - 1

/** 장 전환 효과 */
const FADE_IN = 'transition-opacity duration-300 starting:opacity-0'

export interface ServiceIntroProps {
  /** 마지막 장부터 시작 */
  startAtLast?: boolean
  /** 카카오 로그인 처리 중 */
  isLoading?: boolean
  /** 카카오 버튼 클릭 */
  onKakaoStart: () => void
}

/** 서비스 소개 3장. 가입-01 · 피그마 0-2 */
export function ServiceIntro({
  startAtLast = false,
  isLoading = false,
  onKakaoStart,
}: ServiceIntroProps) {
  const [step, setStep] = useState(startAtLast ? LAST_STEP : 0)
  const { subtitle, title, Art } = STEPS[step]

  // 안전 영역은 기기마다 달라 임의값 사용
  return (
    <div className="flex min-h-0 flex-1 flex-col pt-[env(safe-area-inset-top)] pb-[max(2rem,env(safe-area-inset-bottom))]">
      <div className="flex h-11 shrink-0 items-center px-2">
        {step > 0 && !isLoading && (
          <button
            type="button"
            aria-label="이전"
            onClick={() => setStep(step - 1)}
            className="flex size-11 items-center justify-center"
          >
            <svg viewBox="0 0 24 24" fill="none" aria-hidden className="size-6">
              <path
                d="M14 7l-5 5 5 5"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        )}
        {step === 0 && (
          <button
            type="button"
            onClick={() => setStep(LAST_STEP)}
            className="text-caption-1 text-text-tertiary ml-auto h-11 px-4"
          >
            건너뛰기
          </button>
        )}
      </div>

      <div aria-live="polite" className="mt-5 shrink-0 px-4 text-center">
        <div key={step} className={FADE_IN}>
          <p className="text-body-1 text-blue-normal font-bold">{subtitle}</p>
          {/* 그림 위치 고정용 두 줄 높이 */}
          <h1 className="text-title-3 mt-3.5 min-h-[2lh] whitespace-pre-line">{title}</h1>
        </div>
      </div>

      {/* 화면 높이에 맞춘 간격이라 임의값 사용 */}
      <div
        key={`art-${step}`}
        className={cn('mt-[9dvh] flex min-h-0 flex-1 items-start justify-center px-11', FADE_IN)}
      >
        <Art className="max-h-full w-full" />
      </div>

      <div
        role="img"
        aria-label={`${STEPS.length}장 중 ${step + 1}장`}
        className="my-3.5 flex shrink-0 justify-center gap-1.5"
      >
        {STEPS.map((s, i) => (
          <span
            key={s.subtitle}
            className={cn(
              'h-1.5 rounded-full transition-all',
              i === step ? 'w-4.5 bg-gray-800' : 'w-1.5 bg-gray-300',
            )}
          />
        ))}
      </div>

      <div className="shrink-0 px-6">
        {step === LAST_STEP ? (
          // 카카오 디자인 가이드 색. !는 Button 기본 색 덮어쓰기용
          <Button
            fullWidth
            disabled={isLoading}
            onClick={onKakaoStart}
            className="bg-[#FEE500]! text-gray-900!"
          >
            {isLoading ? (
              <>
                <Spinner className="size-4" /> 로그인 중
              </>
            ) : (
              '카카오로 3초 만에 시작하기'
            )}
          </Button>
        ) : (
          <Button fullWidth onClick={() => setStep(step + 1)}>
            다음
          </Button>
        )}
      </div>
    </div>
  )
}
