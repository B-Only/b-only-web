import type { ReactNode } from 'react'
import { Button } from '@/shared/ui'

interface MessageProps {
  title: string
  description: string
  /** 아이콘 모양 */
  children: ReactNode
}

const Message = ({ title, description, children }: MessageProps) => (
  <div role="alert" className="flex flex-col items-center text-center">
    <svg viewBox="0 0 96 96" fill="none" aria-hidden className="size-24">
      {children}
    </svg>
    <h1 className="text-title-2 mt-3">{title}</h1>
    <p className="text-body-3 text-text-tertiary mt-1.5 whitespace-pre-line">{description}</p>
  </div>
)

/** 잘못된 초대 링크. 피그마 0-10-1 */
export function WrongInviteLink({ onStart }: { onStart: () => void }) {
  return (
    <>
      <div className="flex min-h-0 flex-1 flex-col justify-center px-6.5">
        <Message
          title="초대 링크를 확인할 수 없어요"
          description={'모임이 삭제됐거나 잘못된 링크예요\n친구에게 링크를 다시 받아 주세요'}
        >
          <linearGradient id="broken-link-left">
            <stop stopColor="#EFECFF" />
            <stop offset="1" stopColor="#829BFF" />
          </linearGradient>
          <linearGradient id="broken-link-right">
            <stop stopColor="#829BFF" />
            <stop offset="1" stopColor="#EFECFF" />
          </linearGradient>
          <g strokeWidth="7">
            <rect x="10" y="38" width="36" height="20" rx="10" stroke="url(#broken-link-left)" />
            <rect x="50" y="38" width="36" height="20" rx="10" stroke="url(#broken-link-right)" />
          </g>
          <path
            d="M48 22.5v7M39.5 25.5l2.5 4.3M56.5 25.5l-2.5 4.3M48 66.5v7M42 66.2l-2.5 4.3M54 66.2l2.5 4.3"
            stroke="#4F6CF6"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </Message>
      </div>
      <div className="shrink-0 px-6 pt-3">
        <Button fullWidth onClick={onStart}>
          비온리 시작하기
        </Button>
      </div>
    </>
  )
}

export interface InviteLoadFailProps {
  onRetry: () => void
  onStart: () => void
}

/** 초대 정보 불러오기 실패. 피그마 0-10-3 */
export function InviteLoadFail({ onRetry, onStart }: InviteLoadFailProps) {
  return (
    <div className="flex min-h-0 flex-1 flex-col items-center justify-center px-6.5">
      <Message
        title="초대 정보를 불러오지 못했어요"
        description={'인터넷 연결을 확인하고\n잠시 후 다시 시도해 주세요'}
      >
        <linearGradient id="cone-body">
          <stop stopColor="#EFECFF" />
          <stop offset="1" stopColor="#829BFF" />
        </linearGradient>
        <linearGradient id="cone-base" x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#C3CEFF" />
          <stop offset="1" stopColor="#829BFF" />
        </linearGradient>
        <path d="M43.2 20.4c1.7-3.7 7.9-3.7 9.6 0L71.3 69H25.2Z" fill="url(#cone-body)" />
        {/* 흰 줄무늬 */}
        <path d="M30 34.7h36v7.8H30ZM26 50.7h44v7.8H26Z" fill="white" fillOpacity="0.85" />
        <rect x="16" y="68.6" width="64" height="9.8" rx="4.9" fill="url(#cone-base)" />
      </Message>
      <button
        type="button"
        onClick={onRetry}
        className="text-body-2 text-primary-foreground mt-8 flex h-11 w-25 items-center justify-center rounded-full bg-gray-900 font-semibold"
      >
        다시 시도
      </button>
      <button
        type="button"
        onClick={onStart}
        className="text-body-3 text-text-tertiary mt-2 h-11 px-3"
      >
        비온리 시작하기
      </button>
    </div>
  )
}
