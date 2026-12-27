import { cn } from '@/shared/lib/cn'

/** 사진이 없는 모임의 바탕색 (피그마 1-3 · 1-7-7). 모임마다 늘 같은 색이 나와요 */
const COLORS = [
  'linear-gradient(90deg, #d9ccf8, #ece0fc)',
  'linear-gradient(90deg, #fedac4, #fcf3f8)',
  'linear-gradient(90deg, #cdf0ea, #d8f8f6)',
  'linear-gradient(90deg, #fdd6e8, #fcecf9)',
  'linear-gradient(90deg, #fff0a2, #fbf9da)',
  'linear-gradient(90deg, #a9d1fb, #dee9f8)',
  'linear-gradient(90deg, #ffd1a0, #fbeedd)',
  'linear-gradient(90deg, #c3e8c0, #ebf5e6)',
]
const colorOf = (name: string) =>
  COLORS[
    [...name].reduce((sum, letter) => (sum * 7 + letter.charCodeAt(0)) % 1009, 0) % COLORS.length
  ]

/** 모임의 동그란 사진. 사진이 없으면 모임 색으로 채워요 */
export function GroupAvatar({
  name,
  imageUrl,
  label,
  className,
}: {
  name: string
  imageUrl: string | null
  /** 색 위에 쓸 이름 앞 글자. 옆에 모임 이름이 없는 곳에서만 써요 (1-6, 1-11) */
  label?: 'initial' | 'short'
  className?: string
}) {
  const shape = cn('shrink-0 rounded-full', className ?? 'size-10')
  if (imageUrl) return <img src={imageUrl} alt="" className={cn(shape, 'object-cover')} />
  return (
    <span
      aria-hidden
      style={{ background: label === 'short' ? undefined : colorOf(name) }}
      className={cn(
        shape,
        'flex items-center justify-center font-bold',
        label === 'short' ? 'text-caption bg-[#9e9e9e] text-white' : 'text-body-2 text-gray-900',
      )}
    >
      {label === 'initial' && name.slice(0, 1)}
      {label === 'short' && shortName(name)}
    </span>
  )
}

/** 컴공24 → 컴공. 영문 · 숫자는 피그마 예시(UMC, 204)처럼 3글자 */
const shortName = (name: string) => name.match(/^[a-z0-9]{1,3}/i)?.[0] ?? name.slice(0, 2)
