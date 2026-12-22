import { cn } from '@/shared/lib/cn'

/** 모임의 동그란 사진. 사진이 없으면 이름 앞 글자를 보여줘요 (1-11) */
export function GroupAvatar({
  name,
  imageUrl,
  className,
}: {
  name: string
  imageUrl: string | null
  className?: string
}) {
  const shape = cn('size-10 shrink-0 rounded-full', className)
  if (imageUrl) return <img src={imageUrl} alt="" className={cn(shape, 'object-cover')} />
  return (
    <span
      aria-hidden
      className={cn(
        shape,
        'text-caption-2 flex items-center justify-center bg-gray-200 font-semibold text-gray-600',
      )}
    >
      {shortName(name)}
    </span>
  )
}

/** 컴공24 → 컴공. 영문 · 숫자는 피그마 예시(UMC, 204)처럼 3글자 */
const shortName = (name: string) => name.match(/^[a-z0-9]{1,3}/i)?.[0] ?? name.slice(0, 2)
