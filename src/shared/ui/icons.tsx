import type { SVGProps } from 'react'

/** 공통 아이콘. 피그마 MVP 와이어프레임에서 SVG로 복사한 원본이에요. viewBox 는 그 안에서 아이콘이 있는 자리예요 */
type IconProps = SVGProps<SVGSVGElement>

/** ‹ 뒤로 가기 */
export const ChevronLeftIcon = (p: IconProps) => (
  <svg viewBox="14 23.5 24 24" fill="currentColor" aria-hidden {...p}>
    <path d="M29.4999 40.021L24.9733 35.4944L29.4999 30.9677C29.9549 30.5127 29.9549 29.7777 29.4999 29.3227C29.0449 28.8677 28.3099 28.8677 27.8549 29.3227L22.4999 34.6777C22.0449 35.1327 22.0449 35.8677 22.4999 36.3227L27.8549 41.6777C28.3099 42.1327 29.0449 42.1327 29.4999 41.6777C29.9433 41.2227 29.9549 40.476 29.4999 40.021Z" />
  </svg>
)

// ─── 빈 화면 · 안내 그림 (디자인시스템 예외상황 컴포넌트) : 색까지 원본 그대로, 화면에서는 96px ───

/** 그림에 쓰는 연보라 → 파랑 그라데이션. fill="url(#id)" 로 써요 */
export const BlueGradient = ({
  id,
  x1 = 0,
  y1 = 0,
  x2 = 0,
  y2 = 0,
}: {
  id: string
  x1?: number
  y1?: number
  x2?: number
  y2?: number
}) => (
  <linearGradient id={id} {...{ x1, y1, x2, y2 }} gradientUnits="userSpaceOnUse">
    <stop stopColor="#EBE8FF" />
    <stop offset="1" stopColor="#7F9AFF" />
  </linearGradient>
)

/** 그림 모서리에 붙는 파란 ✕ */
export const CrossBadge = ({ cx, cy }: { cx: number; cy: number }) => (
  <>
    <circle cx={cx} cy={cy} r="13" fill="var(--color-blue-normal)" />
    <path
      d={`M${cx - 4.5} ${cy - 4.5}l9 9m0 -9l-9 9`}
      strokeWidth="3"
      strokeLinecap="round"
      stroke="white"
    />
  </>
)

/** 불러오기 실패 */
export const LoadErrorArt = (p: IconProps) => (
  <svg viewBox="44 32 96 96" aria-hidden {...p}>
    <BlueGradient id="load-error-cone" x1={68} x2={116} />
    <BlueGradient id="load-error-base" y1={88} y2={106} />
    <linearGradient id="load-error-stripe" x1="72" x2="112" gradientUnits="userSpaceOnUse">
      <stop stopColor="white" />
      <stop offset="1" stopColor="#EDF0FF" />
    </linearGradient>
    <path d="M87 48C90.3333 44 93.6667 44 97 48L116 98H68L87 48Z" fill="url(#load-error-cone)" />
    <path d="M81.6796 62H102.32L105.36 70H78.6396L81.6796 62Z" fill="url(#load-error-stripe)" />
    <path d="M75.5996 78H108.4L111.44 86H72.5596L75.5996 78Z" fill="url(#load-error-stripe)" />
    <rect x="60" y="96" width="64" height="10" rx="5" fill="url(#load-error-base)" />
  </svg>
)

/** 인터넷 연결 없음 · 바탕 지도 불러오기 실패 */
export const OfflineArt = (p: IconProps) => (
  <svg viewBox="188 32 96 96" aria-hidden {...p}>
    <BlueGradient id="offline-cloud" y1={58} y2={102} />
    <path
      d="M232 58C240.901 58 248.292 64.4607 249.741 72.9482C251.378 72.3355 253.15 72 255 72C263.284 72 270 78.7157 270 87C270 94.9482 263.818 101.451 256 101.966V102H216C208.268 102 202 95.732 202 88C202 80.914 207.265 75.058 214.096 74.1289C215.032 65.067 222.691 58 232 58Z"
      fill="url(#offline-cloud)"
    />
    <CrossBadge cx={259} cy={99} />
  </svg>
)

/** ✕ 닫기 */
export const CloseIcon = (p: IconProps) => (
  <svg viewBox="310 488 16 16" fill="currentColor" aria-hidden {...p}>
    <rect
      x="313.757"
      y="499.182"
      width="10.5"
      height="1.5"
      rx="0.75"
      transform="rotate(-45 313.757 499.182)"
    />
    <rect
      x="314.818"
      y="491.758"
      width="10.5"
      height="1.5"
      rx="0.75"
      transform="rotate(45 314.818 491.758)"
    />
  </svg>
)
