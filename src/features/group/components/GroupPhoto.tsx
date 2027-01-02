import { useState } from 'react'
import { cn } from '@/shared/lib/cn'

/** 이름 앞 2글자. 이모지도 1글자로 계산 */
const firstTwo = (name: string) =>
  [...new Intl.Segmenter('ko').segment(name)]
    .slice(0, 2)
    .map((s) => s.segment)
    .join('')

export interface GroupPhotoProps {
  name: string
  imageUrl: string | null
  size?: 'sm' | 'lg'
}

/** 모임 사진. 없으면 이름 앞 2글자 */
export function GroupPhoto({ name, imageUrl, size = 'lg' }: GroupPhotoProps) {
  const [isLoaded, setIsLoaded] = useState(false)
  const sizeClass = size === 'lg' ? 'size-16 text-title-2' : 'size-10 text-body-3 font-bold'

  if (imageUrl) {
    return (
      <img
        src={imageUrl}
        alt=""
        onLoad={() => setIsLoaded(true)}
        className={cn(
          'shrink-0 rounded-full bg-gray-300 object-cover transition-[filter] duration-300',
          // 사진이 늦게 오면 흐리게 보여주다가 선명하게
          !isLoaded && 'blur-md',
          sizeClass,
        )}
      />
    )
  }
  return (
    <span
      aria-hidden
      className={cn(
        'text-primary-foreground flex shrink-0 items-center justify-center rounded-full bg-gray-500',
        sizeClass,
      )}
    >
      {firstTwo(name)}
    </span>
  )
}
