import type { ReactNode, SVGProps } from 'react'
import type { PlaceCardType, PlaceCategory } from '@/shared/types'

/**
 * 지도 화면 아이콘. 피그마 MVP 와이어프레임에서 SVG로 복사한 원본이에요.
 * viewBox 는 피그마 화면 안에서 아이콘이 있는 자리라서 숫자가 커요.
 * 바뀌면 피그마에서 다시 복사해 path 와 viewBox 를 함께 바꿔요.
 */
type IconProps = SVGProps<SVGSVGElement>
type ShapeProps = IconProps & { children: ReactNode }

const Solid = ({ children, ...props }: ShapeProps) => (
  <svg fill="currentColor" aria-hidden {...props}>
    {children}
  </svg>
)
const Line = ({ children, ...props }: ShapeProps) => (
  <svg
    fill="none"
    stroke="currentColor"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden
    {...props}
  >
    {children}
  </svg>
)

// ─── 버튼 · 검색창 ───

export const SearchIcon = (p: IconProps) => (
  <Line viewBox="35.6 27.7 20.15 20.15" strokeWidth="1.67917" {...p}>
    <circle cx="45.2352" cy="37.1605" r="6.71667" />
    <path d="M49.8525 42.1628L54.0505 46.3608" />
  </Line>
)

/** 안 읽은 알림이 있으면 빨간 점이 붙어요 */
export const BellIcon = ({ hasUnread, ...p }: IconProps & { hasUnread?: boolean }) =>
  hasUnread ? (
    <Line viewBox="357 26 24 24" strokeWidth="1.8" {...p}>
      <path d="M376 37V38.756C376 39.5516 376.317 40.3145 376.879 40.877L377.482 41.48C377.729 41.7275 377.897 42.0426 377.965 42.3856C378.033 42.7285 377.998 43.0839 377.865 43.4069C377.731 43.73 377.504 44.0062 377.214 44.2007C376.923 44.3952 376.582 44.4994 376.232 44.5H361.768C361.418 44.4999 361.077 44.396 360.786 44.2015C360.495 44.0071 360.268 43.7308 360.134 43.4075C360.001 43.0843 359.966 42.7287 360.034 42.3856C360.102 42.0425 360.271 41.7273 360.518 41.48L361.12 40.877C361.399 40.5986 361.62 40.268 361.771 39.904C361.922 39.5401 362 39.15 362 38.756V36C362 34.1435 362.738 32.363 364.051 31.0503C365.363 29.7375 367.144 29 369 29M372.5 44.5C372.5 44.9596 372.41 45.4148 372.234 45.8394C372.058 46.264 371.8 46.6499 371.475 46.9749C371.15 47.2999 370.764 47.5577 370.34 47.7336C369.915 47.9095 369.46 48 369 48C368.541 48 368.086 47.9095 367.661 47.7336C367.236 47.5577 366.85 47.2999 366.525 46.9749C366.2 46.6499 365.943 46.264 365.767 45.8394C365.591 45.4148 365.5 44.9596 365.5 44.5" />
      <circle cx="375" cy="31" r="3" fill="var(--color-danger)" stroke="var(--color-danger)" />
    </Line>
  ) : (
    <Line viewBox="30 26 24 24" strokeWidth="1.8" {...p}>
      <path d="M39.4759 45.8714C39.9348 46.8486 40.8527 47.5 42 47.5C43.1473 47.5 44.0652 46.8486 44.5241 45.8714M35.1161 35.0143C35.1161 31.4314 38.2139 28.5 42 28.5C45.7861 28.5 48.8839 31.4314 48.8839 35.0143V39.0314C48.8839 39.9 49.3428 40.7686 50.0312 41.42L50.7195 42.0714C51.2932 42.6143 50.949 43.7 50.0312 43.7H33.9688C33.051 43.7 32.7068 42.6143 33.2805 42.0714L33.9688 41.42C34.6572 40.7686 35.1161 39.9 35.1161 39.0314V35.0143Z" />
    </Line>
  )

export const ChevronDownIcon = (p: IconProps) => (
  <Solid viewBox="302.686 31.17 14 14" {...p}>
    <path d="M307.008 36.0107L309.686 38.6824L312.363 36.0107L313.186 36.8332L309.686 40.3332L306.186 36.8332L307.008 36.0107Z" />
  </Solid>
)
export const ChevronRightIcon = (p: IconProps) => (
  <Solid viewBox="56.15 78 14 14" {...p}>
    <path d="M60.9854 87.6775L63.657 85L60.9854 82.3225L61.8079 81.5L65.3079 85L61.8079 88.5L60.9854 87.6775Z" />
  </Solid>
)

/** 회색 동그라미 안의 ✕ (입력 지우기) */
export const ClearIcon = (p: IconProps) => (
  <Solid viewBox="103.5 1090 18 18" {...p}>
    <rect x="103.5" y="1090" width="18" height="18" rx="9" />
    <g fill="white">
      <rect
        x="109.282"
        y="1101.09"
        width="7.5"
        height="1.6"
        rx="0.8"
        transform="rotate(-45 109.282 1101.09)"
      />
      <rect
        x="110.414"
        y="1095.78"
        width="7.5"
        height="1.6"
        rx="0.8"
        transform="rotate(45 110.414 1095.78)"
      />
    </g>
  </Solid>
)

export const MyLocationIcon = (p: IconProps) => (
  <Solid viewBox="36 1087 24 24" {...p}>
    <circle cx="48" cy="1099" r="6.2" fill="none" stroke="currentColor" strokeWidth="1.6" />
    <circle cx="48" cy="1099" r="2.5" />
    <rect x="47.2002" y="1088" width="1.6" height="4" rx="0.8" />
    <rect x="47.2002" y="1106" width="1.6" height="4" rx="0.8" />
    <rect x="37" y="1098.2" width="4" height="1.6" rx="0.8" />
    <rect x="55" y="1098.2" width="4" height="1.6" rx="0.8" />
  </Solid>
)

// ─── 장소 카드 ───

export const ShareIcon = (p: IconProps) => (
  <Solid viewBox="89 623 16 16" {...p}>
    <path d="M93.1942 627.472C93.1942 627.839 93.4942 628.139 93.8609 628.139H98.9209L93.0009 634.059C92.7409 634.319 92.7409 634.739 93.0009 634.999C93.2609 635.259 93.6809 635.259 93.9409 634.999L99.8609 629.079V634.139C99.8609 634.506 100.161 634.806 100.528 634.806C100.894 634.806 101.194 634.506 101.194 634.139V627.472C101.194 627.106 100.894 626.806 100.528 626.806H93.8609C93.4942 626.806 93.1942 627.106 93.1942 627.472Z" />
  </Solid>
)
/** 좋아요를 눌렀으면 채운 모양, 아니면 선 */
export const LikeIcon = ({ filled, ...p }: IconProps & { filled?: boolean }) =>
  filled ? (
    <Solid viewBox="114 296 16 16" {...p}>
      <path d="M114.667 310H117.333V302H114.667V310ZM129.333 302.667C129.333 301.933 128.733 301.333 128 301.333H123.793L124.427 298.287L124.447 298.073C124.447 297.8 124.333 297.547 124.153 297.367L123.447 296.667L119.06 301.06C118.813 301.3 118.667 301.633 118.667 302V308.667C118.667 309.4 119.267 310 120 310H126C126.553 310 127.027 309.667 127.227 309.187L129.24 304.487C129.3 304.333 129.333 304.173 129.333 304V302.667Z" />
    </Solid>
  ) : (
    <Solid viewBox="41 623 16 16" {...p}>
      <path d="M47.0001 637.666H53.0001C53.5534 637.666 54.0267 637.333 54.2267 636.853L56.2401 632.153C56.3001 632 56.3334 631.84 56.3334 631.666V630.333C56.3334 629.6 55.7334 629 55.0001 629H50.7934L51.4267 625.953L51.4467 625.74C51.4467 625.466 51.3334 625.213 51.1534 625.033L50.4467 624.333L46.0534 628.726C45.8134 628.966 45.6667 629.3 45.6667 629.666V636.333C45.6667 637.066 46.2667 637.666 47.0001 637.666ZM47.0001 629.666L49.8934 626.773L49.0001 630.333H55.0001V631.666L53.0001 636.333H47.0001V629.666ZM41.6667 629.666H44.3334V637.666H41.6667V629.666Z" />
    </Solid>
  )
/** 저장했으면 채운 모양, 아니면 선 */
export const WishIcon = ({ filled, ...p }: IconProps & { filled?: boolean }) =>
  filled ? (
    <Solid viewBox="278 488 16 16" {...p}>
      <path d="M286 489.5C286.433 493.4 288.6 495.567 292.5 496C288.6 496.433 286.433 498.6 286 502.5C285.567 498.6 283.4 496.433 279.5 496C283.4 495.567 285.567 493.4 286 489.5Z" />
    </Solid>
  ) : (
    <Line viewBox="162 694 16 16" strokeWidth="1.3" {...p}>
      <path d="M170 695C170.467 699.2 172.8 701.533 177 702C172.8 702.467 170.467 704.8 170 709C169.533 704.8 167.2 702.467 163 702C167.2 701.533 169.533 699.2 170 695Z" />
    </Line>
  )

// ─── 지도 핀 (아이콘 정리) : viewBox 한 변 = 핀 지름의 60% ───

/** 업종 아이콘 : 일반 핀, 사진 없는 장소 카드 */
export function CategoryIcon({ category, ...p }: IconProps & { category: PlaceCategory }) {
  if (category === 'FOOD') {
    return (
      <Line viewBox="192.1 514.6 16.8 16.8" {...p}>
        <path
          strokeWidth="1.4"
          d="M196.5 517V520.6C196.5 521.667 197.033 522.2 198.1 522.2C199.167 522.2 199.7 521.667 199.7 520.6V517M198.1 517V529"
        />
        <path
          fill="currentColor"
          strokeWidth="1.2"
          d="M204 529V517.2C206.1 518.6 206.1 522.4 204 523.8V529Z"
        />
      </Line>
    )
  }
  if (category === 'CAFE') {
    return (
      <Line viewBox="321.6 514.6 16.8 16.8" {...p}>
        <path
          fill="currentColor"
          stroke="none"
          d="M324.5 520H333V524.6C333 526.867 331.933 528 329.8 528H327.7C325.567 528 324.5 526.867 324.5 524.6V520Z"
        />
        <path
          strokeWidth="1.4"
          d="M333 521.6C334.867 521.6 335.8 522.267 335.8 523.6C335.8 524.933 334.867 525.6 333 525.6"
        />
        <path strokeWidth="1.2" d="M327 517V518.6M330 517V518.6" />
      </Line>
    )
  }
  if (category === 'CULTURE') {
    return (
      <Solid viewBox="454.6 514.6 16.8 16.8" {...p}>
        <path d="M457 521L463 517.3L469 521H457Z" />
        <rect x="458.4" y="522" width="1.7" height="5" />
        <rect x="462.15" y="522" width="1.7" height="5" />
        <rect x="465.9" y="522" width="1.7" height="5" />
        <rect x="457" y="527.6" width="12" height="1.4" />
      </Solid>
    )
  }
  return (
    <Solid viewBox="45.6 514.6 16.8 16.8" {...p}>
      <path
        fillRule="evenodd"
        d="M53.9997 517.167C51.5497 517.167 49.333 519.045 49.333 521.95C49.333 523.887 50.8905 526.179 53.9997 528.833C57.1088 526.179 58.6663 523.887 58.6663 521.95C58.6663 519.045 56.4497 517.167 53.9997 517.167ZM54.0003 520.375a1.45833 1.45833 0 1 1 0 2.91666a1.45833 1.45833 0 1 1 0-2.91666Z"
      />
    </Solid>
  )
}

/** 핀 종류 아이콘. 일반 핀은 업종 아이콘을 써요 */
export function PinIcon({
  kind,
  category,
  ...p
}: IconProps & { kind: PlaceCardType; category: PlaceCategory }) {
  if (kind === 'wish') {
    return (
      <Solid viewBox="37.8 278.8 20.4 20.4" {...p}>
        <path d="M48 281C48.5333 285.8 51.2 288.467 56 289C51.2 289.533 48.5333 292.2 48 297C47.4667 292.2 44.8 289.533 40 289C44.8 288.467 47.4667 285.8 48 281Z" />
      </Solid>
    )
  }
  if (kind === 'appointment') {
    return (
      <Solid viewBox="101.2 278.2 21.6 21.6" {...p}>
        <circle cx="106.75" cy="284.5" r="3.375" />
        <path d="M101.75 294C101.75 291.377 103.877 289.25 106.5 289.25V289.25C109.123 289.25 111.25 291.377 111.25 294V294.625C111.25 295.661 110.411 296.5 109.375 296.5H103.625C102.589 296.5 101.75 295.661 101.75 294.625V294Z" />
        <circle cx="117.25" cy="285.25" r="3" />
        <path d="M113 294.25C113 291.903 114.903 290 117.25 290V290C119.597 290 121.5 291.903 121.5 294.25V294.625C121.5 295.661 120.661 296.5 119.625 296.5H114.875C113.839 296.5 113 295.661 113 294.625V294.25Z" />
      </Solid>
    )
  }
  if (kind === 'moment') {
    // 폴라로이드 : 안쪽 사진 자리는 핀 색이 비쳐요
    return (
      <Solid viewBox="228 277 24 24" {...p}>
        <path
          fillRule="evenodd"
          d="M234 279.667h12a2 2 0 0 1 2 2v14.6667a2 2 0 0 1-2 2h-12a2 2 0 0 1-2-2v-14.6667a2 2 0 0 1 2-2ZM234.667 281.667a.6667.6667 0 0 0-.6667.6667v9.3333a.6667.6667 0 0 0 .6667.6667h10.6667a.6667.6667 0 0 0 .6667-.6667v-9.3333a.6667.6667 0 0 0-.6667-.6667Z"
        />
      </Solid>
    )
  }
  return <CategoryIcon category={category} {...p} />
}

/** 공개 전 모먼트 핀 */
export const LockIcon = (p: IconProps) => (
  <Solid viewBox="301.5 277 24 24" {...p}>
    <path
      d="M309 287.975V283.975C309 278.675 318 278.675 318 283.975V287.975"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    />
    <rect x="306" y="287" width="15" height="11" rx="3" />
  </Solid>
)

// ─── 검색 목록 (1-12, 1-12-1) ───

/** 검색 목록 왼쪽 아이콘. word = 검색어 기록, none = 일반 장소 */
export function SearchRowIcon({ kind, ...p }: IconProps & { kind: PlaceCardType | 'word' }) {
  if (kind === 'word') {
    return (
      <Line viewBox="40.5 893 16 16" strokeWidth="1.5" {...p}>
        <circle cx="47" cy="899.5" r="4.75" />
        <path d="M51 903.5L55 907.5" />
      </Line>
    )
  }
  if (kind === 'wish') {
    return (
      <Solid viewBox="40 713 16 16" {...p}>
        <path d="M48 714C48.525 718.025 50.975 720.475 55 721C50.975 721.525 48.525 723.975 48 728C47.475 723.975 45.025 721.525 41 721C45.025 720.475 47.475 718.025 48 714Z" />
      </Solid>
    )
  }
  if (kind === 'appointment') {
    return (
      <Solid viewBox="104 713 16 16" {...p}>
        <circle cx="109.594" cy="717.281" r="2.84375" />
        <circle cx="116.375" cy="717.938" r="2.1875" />
        <path d="M105 727.562C105 723.8 106.925 721.875 109.594 721.875C112.262 721.875 114.188 723.8 114.188 727.562H105Z" />
        <path d="M115.062 727.562C115.062 725.025 114.625 723.45 113.925 722.4C114.45 722.137 115.15 722.05 115.937 722.05C117.95 722.05 119 723.625 119 727.562H115.062Z" />
      </Solid>
    )
  }
  if (kind === 'moment') {
    return (
      <Solid viewBox="168 713 16 16" {...p}>
        <path d="M170.75 715.312H181.25C182.417 715.312 183 715.896 183 717.062V724.938C183 726.104 182.417 726.688 181.25 726.688H170.75C169.583 726.688 169 726.104 169 724.938V717.062C169 715.896 169.583 715.312 170.75 715.312Z" />
        <path
          d="M170.312 724.5L173.375 721L176.875 723.625L179.062 721.875L181.688 724.5"
          fill="none"
          stroke="var(--color-gray-100)"
          strokeWidth="1.225"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="179.5" cy="718.812" r="1.3125" fill="var(--color-gray-100)" />
      </Solid>
    )
  }
  return (
    <Solid viewBox="232 713 16 16" {...p}>
      <path d="M240 713.5C236.85 713.5 234 715.915 234 719.65C234 722.14 236.003 725.087 240 728.5C243.997 725.087 246 722.14 246 719.65C246 715.915 243.15 713.5 240 713.5Z" />
      <circle cx="240" cy="719.5" r="1.875" fill="white" />
    </Solid>
  )
}

// ─── 빈 화면 · 안내 그림 (예외 상황 아이콘) : 색까지 원본 그대로, 화면에서는 56px ───

/** 위에서 아래로 옅어지는 회색 */
const GrayGradient = ({
  id,
  y1,
  y2,
  from = '#F5F5F5',
  to = '#B8B8B8',
}: {
  id: string
  y1: number
  y2: number
  from?: string
  to?: string
}) => (
  <linearGradient id={id} x1="0" y1={y1} x2="0" y2={y2} gradientUnits="userSpaceOnUse">
    <stop stopColor={from} />
    <stop offset="1" stopColor={to} />
  </linearGradient>
)

/** 위시 없음 (1-2) */
export const NoWishArt = (p: IconProps) => (
  <svg viewBox="332 32 96 96" aria-hidden {...p}>
    <path d="M348 62L368 56V104L348 110V62Z" fill="#DBDBDB" />
    <path d="M368 56L392 62V110L368 104V56Z" fill="#F5F5F5" />
    <path d="M392 62L412 56V104L392 110V62Z" fill="#B8B8B8" />
    <path
      d="M386 86C382 80 376 74 376 66C376 60 380.5 55 386 55C391.5 55 396 60 396 66C396 74 390 80 386 86Z"
      fill="#5C5C5C"
    />
    <circle cx="386" cy="66" r="4" fill="white" />
  </svg>
)
/** 약속 없음 (1-3) */
export const NoAppointmentArt = (p: IconProps) => (
  <svg viewBox="476 173 96 96" aria-hidden {...p}>
    <GrayGradient id="no-appointment" y1={197} y2={213} from="#B8B8B8" to="#999999" />
    <rect
      x="495"
      y="198"
      width="58"
      height="50"
      rx="9"
      fill="#F5F5F5"
      strokeWidth="2"
      stroke="#DBDBDB"
    />
    <path
      d="M494 207C494 201.477 498.477 197 504 197H544C549.523 197 554 201.477 554 207V213H494V207Z"
      fill="url(#no-appointment)"
    />
    <rect x="508" y="190" width="5" height="13" rx="2.5" fill="#5C5C5C" />
    <rect x="535" y="190" width="5" height="13" rx="2.5" fill="#5C5C5C" />
    <path
      d="M517 222L531 236M531 222L517 236"
      strokeWidth="5"
      strokeLinecap="round"
      stroke="#999999"
    />
  </svg>
)
/** 모먼트 없음 (1-4) */
export const NoMomentArt = (p: IconProps) => (
  <svg viewBox="620 32 96 96" aria-hidden {...p}>
    <GrayGradient id="no-moment" y1={77} y2={91} from="#B8B8B8" to="#999999" />
    <rect
      x="640"
      y="62"
      width="48"
      height="40"
      rx="6"
      transform="rotate(-8 640 62)"
      fill="#DBDBDB"
    />
    <rect
      x="649"
      y="61"
      width="46"
      height="38"
      rx="5"
      fill="white"
      strokeWidth="2"
      stroke="#B8B8B8"
    />
    <rect x="653" y="65" width="38" height="26" rx="3" fill="#F5F5F5" />
    <path d="M653 91L665 77L672 84L678 79L691 91H653Z" fill="url(#no-moment)" />
    <circle cx="682.5" cy="72.5" r="3.5" fill="#5C5C5C" />
  </svg>
)
/** 검색 결과 없음 (1-12-2) */
export const NoResultArt = (p: IconProps) => (
  <svg viewBox="44 173 96 96" aria-hidden {...p}>
    <GrayGradient id="no-result" y1={189} y2={235} to="#999999" />
    <path d="M102 229L118 245" strokeWidth="10" strokeLinecap="round" stroke="#5C5C5C" />
    <circle cx="85" cy="212" r="23" fill="url(#no-result)" />
    <circle cx="85" cy="212" r="14" fill="#FAFAFA" />
  </svg>
)
/** 알림 없음 (1-11) */
export const NoNotificationArt = (p: IconProps) => (
  <svg viewBox="188 173 96 96" aria-hidden {...p}>
    <GrayGradient id="no-notification" y1={191} y2={233} />
    <circle cx="236" cy="191" r="4" fill="#B8B8B8" />
    <path
      d="M236 191C224 191 218 200 218 211V225L212 233H260L254 225V211C254 200 248 191 236 191Z"
      fill="url(#no-notification)"
    />
    <ellipse cx="236" cy="236" rx="6" ry="5" fill="#5C5C5C" />
  </svg>
)
/** 위치 권한 꺼짐 (P-예외-07) */
export const LocationOffArt = (p: IconProps) => (
  <svg viewBox="636 186 64 72" aria-hidden {...p}>
    <GrayGradient id="location-off" y1={190} y2={253} to="#999999" />
    <ellipse cx="668" cy="254" rx="14" ry="3" fill="#DBDBDB" />
    <path
      d="M668 253C662 243 646 229 646 213C646 200 656 190 668 190C680 190 690 200 690 213C690 229 674 243 668 253Z"
      fill="url(#location-off)"
    />
    <circle cx="668" cy="213" r="9" fill="white" />
  </svg>
)
