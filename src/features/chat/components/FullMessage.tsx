import { Header } from '@/shared/ui'

/** 긴 메시지 전체보기 (2-2-4-1). 보낸 사람 · 시각 없이 글만 보여줘요 */
export function FullMessage({ text }: { text: string }) {
  return (
    <div className="bg-bg absolute inset-0 z-30 flex flex-col">
      <Header title="전체보기" back />
      <p className="text-body-2 min-h-0 flex-1 overflow-y-auto p-4 wrap-anywhere whitespace-pre-wrap">
        {text}
      </p>
    </div>
  )
}
