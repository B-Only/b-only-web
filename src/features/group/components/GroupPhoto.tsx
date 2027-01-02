/** 이름 앞 2글자. 이모지도 1글자로 계산 */
const firstTwo = (name: string) =>
  [...new Intl.Segmenter('ko').segment(name)]
    .slice(0, 2)
    .map((s) => s.segment)
    .join('')

/** 모임 사진. 없으면 이름 앞 2글자 */
export function GroupPhoto({ name, imageUrl }: { name: string; imageUrl: string | null }) {
  if (imageUrl) return <img src={imageUrl} alt="" className="size-16 rounded-full object-cover" />
  return (
    <span
      aria-hidden
      className="text-title-2 text-primary-foreground flex size-16 items-center justify-center rounded-full bg-gray-500"
    >
      {firstTwo(name)}
    </span>
  )
}
