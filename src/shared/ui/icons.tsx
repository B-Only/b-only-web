import type { SVGProps } from 'react'

/** 공통 아이콘. 피그마 MVP 와이어프레임에서 SVG로 복사한 원본이에요. viewBox 는 그 안에서 아이콘이 있는 자리예요 */
type IconProps = SVGProps<SVGSVGElement>

/** ‹ 뒤로 가기 */
export const ChevronLeftIcon = (p: IconProps) => (
  <svg viewBox="14 23.5 24 24" fill="currentColor" aria-hidden {...p}>
    <path d="M29.4999 40.021L24.9733 35.4944L29.4999 30.9677C29.9549 30.5127 29.9549 29.7777 29.4999 29.3227C29.0449 28.8677 28.3099 28.8677 27.8549 29.3227L22.4999 34.6777C22.0449 35.1327 22.0449 35.8677 22.4999 36.3227L27.8549 41.6777C28.3099 42.1327 29.0449 42.1327 29.4999 41.6777C29.9433 41.2227 29.9549 40.476 29.4999 40.021Z" />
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
