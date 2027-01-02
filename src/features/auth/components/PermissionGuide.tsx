import { useState, type ReactNode } from 'react'
import { Navigate, useNavigate } from 'react-router'
import { useSignupStore } from '@/features/auth/signupStore'
import { getNextPath } from '@/features/auth/store'
import { Button } from '@/shared/ui'

/** 아이폰 사파리는 홈 화면에 추가한 앱에서만 알림 가능 */
const canNotify = 'Notification' in window

/** 허용 · 거부 상관없이 응답하면 끝 */
const askLocation = () =>
  new Promise<void>((resolve) => {
    if (!navigator.geolocation) return resolve()
    navigator.geolocation.getCurrentPosition(
      () => resolve(),
      () => resolve(),
      { maximumAge: Infinity, timeout: 1000 },
    )
  })

const askNotification = async () => {
  if (!canNotify) return
  try {
    await Notification.requestPermission()
  } catch {
    // 팝업을 못 띄워도 다음 화면으로 이동
  }
}

interface PermissionItemProps {
  title: string
  description: string
  /** 아이콘 모양 */
  children: ReactNode
}

const PermissionItem = ({ title, description, children }: PermissionItemProps) => (
  <li className="rounded-button bg-bg-sub flex h-20 items-center gap-4 px-4.5">
    <svg viewBox="0 0 40 40" aria-hidden className="size-10 shrink-0">
      {children}
    </svg>
    <div>
      <p className="text-title-3">{title}</p>
      <p className="text-body-3 text-text-tertiary mt-1">{description}</p>
    </div>
  </li>
)

/** 위치 · 알림 권한 안내. 가입-05 · 피그마 0-4-5 */
export function PermissionGuide() {
  const navigate = useNavigate()
  const isJustSignedUp = useSignupStore((s) => s.name !== '')
  const [isAsking, setIsAsking] = useState(false)
  const nextPath = getNextPath('/groups/start')

  // 새로고침하면 다음 화면으로 (가입은 이미 끝남)
  if (!isJustSignedUp) return <Navigate to={nextPath} replace />

  const handleConfirm = async () => {
    setIsAsking(true)
    // 클릭 직후에만 알림 팝업을 허용하는 브라우저(사파리)가 있어 동시에 요청
    await Promise.all([askLocation(), askNotification()])
    navigate(nextPath, { replace: true })
  }

  return (
    <>
      <div className="min-h-0 flex-1 overflow-y-auto px-6.5 pt-9">
        <h1 className="text-title-1 whitespace-pre-line">
          {'편하게 앱 이용을 위해\n권한을 허용해 주세요'}
        </h1>
        <p className="text-body-3 text-text-tertiary mt-2">허용하지 않아도 비온리를 쓸 수 있어요</p>

        <svg aria-hidden className="absolute size-0">
          <linearGradient id="permission-icon" x1="0" y1="0" x2="0" y2="1">
            <stop stopColor="#A8B7F8" />
            <stop offset="1" stopColor="#4F6CF6" />
          </linearGradient>
        </svg>

        <ul className="mt-7 flex flex-col gap-2.5">
          <PermissionItem title="위치 (선택)" description="내 주변 장소를 지도에서 바로 보여줘요">
            <ellipse cx="20" cy="34" rx="7" ry="2" fill="#4F6CF6" />
            <path
              fill="url(#permission-icon)"
              fillRule="evenodd"
              d="M20 4c-5.8 0-10.5 4.6-10.5 10.3C9.5 21.5 20 33 20 33s10.5-11.5 10.5-18.7C30.5 8.6 25.8 4 20 4Zm0 6a4.3 4.3 0 1 1 0 8.6 4.3 4.3 0 0 1 0-8.6Z"
            />
          </PermissionItem>
          {canNotify && (
            <PermissionItem
              title="알림 (선택)"
              description="약속 제안 · 확정 · 모먼트 소식을 알려줘요"
            >
              <circle cx="20" cy="31" r="3" fill="#4F6CF6" />
              <path
                fill="url(#permission-icon)"
                d="M20 5a2 2 0 0 0-2 2v.7A9 9 0 0 0 11 16.5V24l-2.3 3.4A1 1 0 0 0 9.5 29h21a1 1 0 0 0 .8-1.6L29 24v-7.5a9 9 0 0 0-7-8.8V7a2 2 0 0 0-2-2Z"
              />
            </PermissionItem>
          )}
        </ul>

        <p className="text-body-3 text-text-tertiary mt-4">
          나중에 마이 &gt; 설정에서 바꿀 수 있어요
        </p>
      </div>

      <div className="shrink-0 px-6 pt-3">
        <Button fullWidth loading={isAsking} onClick={handleConfirm}>
          확인
        </Button>
      </div>
    </>
  )
}
