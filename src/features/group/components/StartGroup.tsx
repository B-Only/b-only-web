import { useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router'
import { SignupHeader, useMeQuery } from '@/features/auth'
import { cn } from '@/shared/lib/cn'
import { withNim } from '@/shared/lib/text'

/** 눌린 색을 보여주는 시간 (ms) */
const PRESSED_TIME = 200

/** 모서리가 둥근 별 */
const STAR_PATH =
  'M-2-10.9a2.16 2.16 0 0 1 4 0l1.9 5.4q.5 1.1 1.6 1.6l5.4 1.9a2.16 2.16 0 0 1 0 4l-5.4 1.9q-1.1.5-1.6 1.6l-1.9 5.4a2.16 2.16 0 0 1-4 0l-1.9-5.4q-.5-1.1-1.6-1.6l-5.4-1.9a2.16 2.16 0 0 1 0-4l5.4-1.9q1.1-.5 1.6-1.6Z'

interface StartCardProps {
  title: string
  description: string
  isPressed: boolean
  onClick: () => void
  /** 아이콘 모양 */
  children: ReactNode
}

const StartCard = ({ title, description, isPressed, onClick, children }: StartCardProps) => (
  <button
    type="button"
    onClick={onClick}
    className={cn(
      'rounded-button relative flex h-25 w-full flex-col p-3 text-left transition-colors',
      isPressed ? 'bg-blue-light-active shadow-card' : 'bg-blue-light',
    )}
  >
    <p className="text-body-2 font-bold">{title}</p>
    <p className="text-body-3 text-text-tertiary mt-1.5 pr-12 break-keep">{description}</p>
    <svg viewBox="0 0 72 72" fill="none" aria-hidden className="absolute right-0 bottom-0 size-18">
      {children}
    </svg>
  </button>
)

/** 첫 모임 시작. 가입 직후 · 피그마 0-5 */
export function StartGroup() {
  const navigate = useNavigate()
  const { data: me } = useMeQuery()
  /** 누른 카드의 이동 주소 */
  const [pressedPath, setPressedPath] = useState<string | null>(null)

  const goToMap = () => navigate('/map', { replace: true })

  // 눌린 색을 잠깐 보여준 뒤 이동
  const handlePress = (path: string) => {
    if (pressedPath) return
    setPressedPath(path)
    setTimeout(() => navigate(path), PRESSED_TIME)
  }

  return (
    <>
      <SignupHeader onBack={goToMap} />

      <div className="min-h-0 flex-1 overflow-y-auto px-6.5 pt-2">
        <h1 className="text-title-1">
          {/* 이름을 불러오기 전에도 줄 높이 유지 */}
          <span className="block min-h-lh">{me && `${withNim(me.name)}, 반가워요!`}</span>첫 모임을
          시작해 볼까요?
        </h1>

        <svg aria-hidden className="absolute size-0">
          <linearGradient id="link-icon">
            <stop stopColor="#B7C2FF" />
            <stop offset="1" stopColor="#607CF2" />
          </linearGradient>
          <linearGradient id="star-icon" x1="0" y1="0" x2="1" y2="1">
            <stop stopColor="#DFE4FF" />
            <stop offset="1" stopColor="#4361DE" />
          </linearGradient>
        </svg>

        <div className="mt-7 flex flex-col gap-3">
          <StartCard
            title="초대 받은 모임에 참여하기"
            description="친구가 보낸 초대 링크나 코드를 입력해 참여해요"
            isPressed={pressedPath === '/groups/join'}
            onClick={() => handlePress('/groups/join')}
          >
            <g stroke="url(#link-icon)" strokeWidth="6.75">
              <rect
                x="33"
                y="9.6"
                width="18.9"
                height="35.1"
                rx="9.45"
                transform="rotate(42.3 42.4 27.2)"
              />
              <rect
                x="15.8"
                y="28.5"
                width="18.9"
                height="35.1"
                rx="9.45"
                transform="rotate(42.3 25.2 46.1)"
              />
            </g>
          </StartCard>
          <StartCard
            title="새 모임 만들기"
            description="내가 모임을 만들고 친구들을 초대해요"
            isPressed={pressedPath === '/groups/new'}
            onClick={() => handlePress('/groups/new')}
          >
            <g fill="url(#star-icon)">
              <path d={STAR_PATH} transform="translate(26 42) rotate(9)" />
              <path d={STAR_PATH} transform="translate(51 24) rotate(9) scale(0.5)" />
              <path d={STAR_PATH} transform="translate(46.5 56) rotate(9) scale(0.4)" />
            </g>
          </StartCard>
        </div>
      </div>

      <button
        type="button"
        onClick={goToMap}
        className="text-body-1 text-text-tertiary mx-6 h-13 shrink-0 font-semibold"
      >
        나중에 할게요
      </button>
    </>
  )
}
