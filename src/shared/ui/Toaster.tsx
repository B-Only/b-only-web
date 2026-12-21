import { useToastStore } from './toast'

/** 앱에 한 번만 둬요 (AppLayout). 토스트는 toast() 함수로 띄워요. */
export function Toaster() {
  const items = useToastStore((s) => s.items)

  return (
    <div
      aria-live="polite"
      className="pointer-events-none absolute inset-x-0 bottom-24 z-50 flex flex-col items-center gap-2 px-4"
    >
      {items.map((t) => (
        <div
          key={t.id}
          role="status"
          className="text-body-2 shadow-float rounded-full bg-gray-900/90 px-4 py-2.5 text-white"
        >
          {t.message}
        </div>
      ))}
    </div>
  )
}
