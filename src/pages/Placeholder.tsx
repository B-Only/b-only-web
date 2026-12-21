import { Header } from '@/shared/ui'

/** 아직 만들지 않은 화면 자리. 각 담당자가 자기 페이지로 바꿔요. */
export function Placeholder({
  title,
  owner,
  features,
  back,
}: {
  title: string
  owner: string
  features: string
  back?: boolean
}) {
  return (
    <>
      <Header title={title} back={back} />
      <div className="flex flex-1 flex-col items-center justify-center gap-2 px-6 py-24 text-center">
        <p className="text-title-2">{title}</p>
        <p className="text-body-2 text-gray-500">담당: {owner}</p>
        <p className="text-caption text-gray-400">{features}</p>
      </div>
    </>
  )
}
