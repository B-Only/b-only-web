import { cn } from '@/shared/lib/cn'

/** 모임의 동그란 사진. 사진이 없으면 첫 글자를 보여줘요 (TODO: 디자이너의 모임 기본 이미지로 바꾸기) */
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
        'text-body-3 flex items-center justify-center bg-gray-200 font-semibold text-gray-600',
      )}
    >
      {name.slice(0, 1)}
    </span>
  )
}
