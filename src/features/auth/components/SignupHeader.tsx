export interface SignupHeaderProps {
  title?: string
  /** 오른쪽 단계 표시. 예: 1/2 */
  step?: string
  onBack: () => void
}

/** 가입 화면 공통 상단 */
export function SignupHeader({ title, step, onBack }: SignupHeaderProps) {
  return (
    <header className="flex h-11 shrink-0 items-center px-2">
      <button
        type="button"
        aria-label="뒤로 가기"
        onClick={onBack}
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
      {title && <h1 className="text-title-3 flex-1 truncate pr-11 text-center">{title}</h1>}
      {step && <span className="text-body-3 text-text-tertiary ml-auto px-2">{step}</span>}
    </header>
  )
}
