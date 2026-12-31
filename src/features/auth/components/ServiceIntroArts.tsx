import type { SVGProps } from 'react'

/**
 * 서비스 소개 그림 3개 (피그마 "디자인 최종" 0-2 원본).
 * 세 그림 모두 피그마 화면에서 같은 영역을 잘라 써서, 넘길 때 위치가 흔들리지 않아요.
 */
const VIEW_BOX = '46 270 284 230'

/** 핀 안의 두 사람. 피그마의 가장 큰 핀을 (0, 0) 기준으로 옮긴 그림이에요 */
const People = () => (
  <g transform="translate(-216.943 -389.811)" fill="#111111">
    <ellipse cx="213.168" cy="386.609" rx="2.427" ry="2.402" />
    <path d="M209.573 393.405C209.573 391.519 211.102 389.989 212.988 389.989C214.875 389.989 216.404 391.519 216.404 393.405V393.689C216.404 394.496 215.75 395.15 214.944 395.15H211.033C210.227 395.15 209.573 394.496 209.573 393.689V393.405Z" />
    <ellipse cx="220.719" cy="387.142" rx="2.157" ry="2.135" />
    <path d="M217.663 393.579C217.663 391.891 219.031 390.523 220.719 390.523C222.406 390.523 223.775 391.891 223.775 393.579V393.733C223.775 394.515 223.141 395.149 222.359 395.149H219.079C218.297 395.149 217.663 394.515 217.663 393.733V393.579Z" />
  </g>
)

const PLAN_PINS = [
  { x: 159, y: 359.6, r: 10, color: '#FFF07A' },
  { x: 216.9, y: 389.8, r: 12.9, color: '#FFF07A' },
  { x: 272.6, y: 338.3, r: 12.5, color: '#86E0FF' },
  { x: 95.3, y: 404.2, r: 9.2, color: '#86E0FF' },
]

/** 1/3 지도와 핀 */
export const MapArt = (p: SVGProps<SVGSVGElement>) => (
  <svg viewBox={VIEW_BOX} aria-hidden {...p}>
    <filter id="intro-pin-shadow" x="-50%" y="-50%" width="200%" height="200%">
      <feDropShadow dx="0" dy="2" stdDeviation="2" floodOpacity="0.2" />
    </filter>
    <rect x="60" y="411" width="247" height="30" fill="#D9D9D9" fillOpacity="0.6" />
    <path d="M247.5 429L184.35 445L185.505 304.562L245.648 287.5L247.5 429Z" fill="#C7D1FD" />
    <path
      d="M184.35 445L121.497 426.928L122.652 286.489L185.505 304.562L184.35 445Z"
      fill="#EDF0FE"
    />
    <path d="M311 446L245.648 428.5V287.5L304 309L311 446Z" fill="#EDF0FE" />
    <path d="M121.497 426.928L56 446.5L66.5 314L122.652 286.489L121.497 426.928Z" fill="#C7D1FD" />
    <circle
      cx="142.5"
      cy="329"
      r="11.2"
      fill="#F5A0F7"
      stroke="white"
      strokeWidth="3"
      filter="url(#intro-pin-shadow)"
    />
    <path
      d="M142.5 322C142.933 326.2 145.1 328.533 149 329C145.1 329.467 142.933 331.8 142.5 336C142.067 331.8 139.9 329.467 136 329C139.9 328.533 142.067 326.2 142.5 322Z"
      fill="#111111"
    />
    {PLAN_PINS.map(({ x, y, r, color }) => (
      <g key={x} transform={`translate(${x} ${y})`}>
        <circle
          r={r - 1.25}
          fill={color}
          stroke="white"
          strokeWidth="2.5"
          filter="url(#intro-pin-shadow)"
        />
        <g transform={`scale(${r / 12.9})`}>
          <People />
        </g>
      </g>
    ))}
  </svg>
)

/** 되는 사람이 많은 날일수록 진해요 */
const DAYS = [
  { day: 25, color: '#F2F2F2' },
  { day: 26, color: '#E4E9FE' },
  { day: 27, color: '#F2F2F2' },
  { day: 28, color: '#C7D1FD' },
  { day: 29, color: '#A8B7F8' },
  { day: 30, color: '#E4E9FE' },
  { day: 31, color: '#F2F2F2' },
]

/** 2/3 되는 날 고르기 */
export const DaysArt = (p: SVGProps<SVGSVGElement>) => (
  <svg viewBox={VIEW_BOX} aria-hidden {...p}>
    {DAYS.map(({ day, color }, i) => (
      <g key={day} transform={`translate(${64.57 + i * 41.143} 383.5)`}>
        <circle r="18.5" fill={color} />
        <text textAnchor="middle" dy="0.35em" fontSize="14" fontWeight="500" fill="#262626">
          {day}
        </text>
      </g>
    ))}
  </svg>
)

/** 뒤에서부터 앞으로 겹쳐요 */
const CARDS = [
  { x: 245.279, y: 324, rotate: 40, color: '#EDF0FE' },
  { x: 200.876, y: 310.301, rotate: 20, color: '#E4E9FE' },
  { x: 154.646, y: 312.524, rotate: 0, color: '#C7D1FD' },
  { x: 101, y: 333.941, rotate: -20, color: '#9EACEC' },
  { x: 55, y: 371.995, rotate: -40, color: '#6E82DB' },
]

/** 3/3 사진 카드와 열린 자물쇠 */
export const MomentArt = (p: SVGProps<SVGSVGElement>) => (
  <svg viewBox={VIEW_BOX} aria-hidden {...p}>
    <linearGradient id="intro-lock" x1="0" y1="0" x2="0" y2="1">
      <stop stopColor="#EDF0FE" />
      <stop offset="1" stopColor="#6E82DB" />
    </linearGradient>
    {CARDS.map(({ x, y, rotate, color }) => (
      <g key={rotate} transform={`translate(${x} ${y}) rotate(${rotate})`}>
        <rect width="70" height="86" rx="8" fill={color} />
        <rect x="6" y="6" width="58" height="66" rx="6" fill="#FFFDFD" />
      </g>
    ))}
    <path
      d="M172.292 434.886C175.255 427.154 182.833 424.147 189.37 426.652C195.906 429.157 199.533 436.459 196.57 444.19L193.278 452.781"
      fill="none"
      stroke="#EDF0FE"
      strokeWidth="8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <rect x="158" y="447" width="48" height="38" rx="10" fill="url(#intro-lock)" />
    <circle cx="182" cy="463" r="4" fill="#2C4194" />
    <rect x="180" y="464" width="4" height="11" rx="2" fill="#2C4194" />
  </svg>
)
