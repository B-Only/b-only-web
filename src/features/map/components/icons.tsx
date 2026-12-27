import type { ReactNode, SVGProps } from 'react'
import type { PlaceCardType, PlaceCategory } from '@/shared/types'

/**
 * 지도 화면 아이콘. 피그마 MVP 와이어프레임을 보고 그린 임시 아이콘이에요.
 * TODO: 디자이너에게 SVG 를 받으면 바꿔요.
 */
type IconProps = SVGProps<SVGSVGElement>

const Line = ({ children, ...props }: IconProps & { children: ReactNode }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden
    {...props}
  >
    {children}
  </svg>
)
const Solid = ({ children, ...props }: IconProps & { children: ReactNode }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...props}>
    {children}
  </svg>
)

const SPARKLE =
  'M12 2.5c.9 5.6 3.9 8.6 9.5 9.5-5.6.9-8.6 3.9-9.5 9.5-.9-5.6-3.9-8.6-9.5-9.5 5.6-.9 8.6-3.9 9.5-9.5Z'

export const SearchIcon = (p: IconProps) => (
  <Line {...p}>
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-4-4" />
  </Line>
)
export const BellIcon = (p: IconProps) => (
  <Line {...p}>
    <path d="M6 10a6 6 0 0 1 12 0c0 5 2 6 2 7H4c0-1 2-2 2-7ZM10 20h4" />
  </Line>
)
export const ChevronDownIcon = (p: IconProps) => (
  <Line {...p}>
    <path d="m6 9 6 6 6-6" />
  </Line>
)
export const ChevronLeftIcon = (p: IconProps) => (
  <Line {...p}>
    <path d="m15 6-6 6 6 6" />
  </Line>
)
export const ChevronRightIcon = (p: IconProps) => (
  <Line {...p}>
    <path d="m9 6 6 6-6 6" />
  </Line>
)
export const CloseIcon = (p: IconProps) => (
  <Line {...p}>
    <path d="M6 6l12 12M18 6 6 18" />
  </Line>
)
/** 회색 동그라미 안의 ✕ (입력 지우기) */
export const ClearIcon = (p: IconProps) => (
  <Solid {...p}>
    <path
      fillRule="evenodd"
      d="M12 2a10 10 0 1 1 0 20 10 10 0 0 1 0-20ZM8.7 7.3 7.3 8.7l3.3 3.3-3.3 3.3 1.4 1.4 3.3-3.3 3.3 3.3 1.4-1.4-3.3-3.3 3.3-3.3-1.4-1.4-3.3 3.3-3.3-3.3Z"
    />
  </Solid>
)
/** 알림 없음 그림 */
export const NoNotificationArt = (p: IconProps) => (
  <svg viewBox="0 0 24 24" aria-hidden {...p}>
    <circle cx="12" cy="20" r="2" fill="var(--color-gray-600)" />
    <path
      d="M12 2a7 7 0 0 1 7 7c0 5 2 7 2 9H3c0-2 2-4 2-9a7 7 0 0 1 7-7Z"
      fill="var(--color-gray-300)"
    />
  </svg>
)
/** 검색 결과 없음 그림 */
export const NoResultArt = (p: IconProps) => (
  <svg viewBox="0 0 48 48" aria-hidden {...p}>
    <path d="m30 30 12 12" stroke="var(--color-gray-600)" strokeWidth="6" strokeLinecap="round" />
    <circle
      cx="20"
      cy="20"
      r="14"
      fill="var(--color-gray-200)"
      stroke="var(--color-gray-400)"
      strokeWidth="4"
    />
  </svg>
)
export const ShareIcon = (p: IconProps) => (
  <Line {...p}>
    <path d="M7 17 17 7M8 7h9v9" />
  </Line>
)
export const LikeIcon = (p: IconProps) => (
  <Line {...p}>
    <path d="M7 11v9H4v-9h3Zm0 0 4-8c1.7 0 2.5 1.2 2.5 2.6V9H19a2 2 0 0 1 2 2.4l-1.3 7A2 2 0 0 1 17.7 20H7" />
  </Line>
)
export const WishIcon = ({ filled, ...p }: IconProps & { filled?: boolean }) =>
  filled ? (
    <Solid {...p}>
      <path d={SPARKLE} />
    </Solid>
  ) : (
    <Line {...p}>
      <path d={SPARKLE} />
    </Line>
  )
const AppointmentIcon = (p: IconProps) => (
  <Solid {...p}>
    <circle cx="7.5" cy="7" r="3.5" />
    <circle cx="16.5" cy="7" r="3.5" />
    <path d="M1.5 19c0-4 2.5-6.5 6-6.5 1.9 0 3.4.7 4.5 2 1.1-1.3 2.6-2 4.5-2 3.5 0 6 2.5 6 6.5h-21Z" />
  </Solid>
)
const MomentIcon = (p: IconProps) => (
  <Solid {...p}>
    <path
      fillRule="evenodd"
      d="M6 3h12a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Zm1 3v9h10V6H7Z"
    />
  </Solid>
)
const FoodIcon = (p: IconProps) => (
  <Line {...p}>
    <path d="M7 3v18M4 3v5a3 3 0 0 0 6 0V3M17 21V3c-2.5 1-4 4-4 8h4" />
  </Line>
)
const CafeIcon = (p: IconProps) => (
  <Solid {...p}>
    <path d="M4 8h13v2h1.5a3.5 3.5 0 0 1 0 7H16a5 5 0 0 1-4 2H9a5 5 0 0 1-5-5V8Zm13 4v3h1.5a1.5 1.5 0 0 0 0-3H17ZM8 3h1.5v3H8zM12 3h1.5v3H12z" />
  </Solid>
)
const CultureIcon = (p: IconProps) => (
  <Line {...p}>
    <path d="m3 9 9-5 9 5H3ZM5 20h14M6 9v8M12 9v8M18 9v8" />
  </Line>
)
const SpotIcon = (p: IconProps) => (
  <Solid {...p}>
    <path
      fillRule="evenodd"
      d="M12 2a7 7 0 0 1 7 7c0 5-7 13-7 13S5 14 5 9a7 7 0 0 1 7-7Zm0 4.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5Z"
    />
  </Solid>
)

/** 업종 아이콘 : 일반 핀, 사진 없는 장소 카드 */
export function CategoryIcon({ category, ...p }: IconProps & { category: PlaceCategory }) {
  if (category === 'FOOD') return <FoodIcon {...p} />
  if (category === 'CAFE') return <CafeIcon {...p} />
  if (category === 'CULTURE') return <CultureIcon {...p} />
  return <SpotIcon {...p} />
}

/** 핀 종류 아이콘. 일반 핀은 업종 아이콘을 써요 */
export function PinIcon({
  kind,
  category,
  ...p
}: IconProps & { kind: PlaceCardType; category: PlaceCategory }) {
  if (kind === 'wish') return <WishIcon filled {...p} />
  if (kind === 'appointment') return <AppointmentIcon {...p} />
  if (kind === 'moment') return <MomentIcon {...p} />
  return <CategoryIcon category={category} {...p} />
}

/** 위치 권한 꺼짐 안내 그림 (회색 그라데이션, P-예외-07) */
export const LocationOffArt = (p: IconProps) => (
  <svg viewBox="0 0 64 72" aria-hidden {...p}>
    <defs>
      <linearGradient id="location-off" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="var(--color-gray-200)" />
        <stop offset="1" stopColor="var(--color-gray-500)" />
      </linearGradient>
    </defs>
    <ellipse cx="32" cy="67" rx="13" ry="3" fill="var(--color-gray-200)" />
    <path
      fill="url(#location-off)"
      fillRule="evenodd"
      d="M32 4a21 21 0 0 1 21 21c0 15-21 41-21 41S11 40 11 25A21 21 0 0 1 32 4Zm0 13a8 8 0 1 0 0 16 8 8 0 0 0 0-16Z"
    />
  </svg>
)
