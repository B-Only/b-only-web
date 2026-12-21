import { useEffect, useState, type ReactNode } from 'react'
import { cn } from '@/shared/lib/cn'
import { Overlay } from './Overlay'

export type SheetSnap = 'collapsed' | 'expanded'

export interface BottomSheetProps {
  open: boolean
  onClose?: () => void
  children: ReactNode
  title?: string
  /**
   * 'modal'  : 뒤 배경을 어둡게 하고 바깥을 누르면 닫혀요 (공유 시트, 되는 날 시트 등)
   * 'docked' : 지도 홈처럼 항상 떠 있고 접힘/펼침 2단계만 바뀌어요 (지도-01, 지도-05)
   */
  mode?: 'modal' | 'docked'
  /** docked 모드의 접힌 높이 / 펼친 높이 */
  collapsedHeight?: number
  expandedHeight?: string
  snap?: SheetSnap
  onSnapChange?: (snap: SheetSnap) => void
}

/**
 * 바텀시트 (A · 지도 담당 공통 컴포넌트)
 * TODO: 손가락으로 끌어서 올리고 내리기(드래그)는 지도 작업 때 추가해요.
 */
export function BottomSheet({
  open,
  onClose,
  children,
  title,
  mode = 'modal',
  collapsedHeight = 120,
  expandedHeight = '70%',
  snap: controlledSnap,
  onSnapChange,
}: BottomSheetProps) {
  const [innerSnap, setInnerSnap] = useState<SheetSnap>('collapsed')
  const snap = controlledSnap ?? innerSnap
  const setSnap = (next: SheetSnap) => {
    setInnerSnap(next)
    onSnapChange?.(next)
  }

  // modal 은 ESC 로 닫기
  useEffect(() => {
    if (!open || mode !== 'modal') return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose?.()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, mode, onClose])

  if (!open) return null

  const isDocked = mode === 'docked'
  const height = isDocked ? (snap === 'expanded' ? expandedHeight : `${collapsedHeight}px`) : 'auto'

  return (
    <Overlay>
      {!isDocked && (
        <div aria-hidden className="absolute inset-0 z-40 bg-black/40" onClick={onClose} />
      )}
      <section
        role={isDocked ? 'region' : 'dialog'}
        aria-modal={!isDocked || undefined}
        aria-label={title}
        style={{ height }}
        className={cn(
          'rounded-t-sheet bg-bg shadow-card absolute inset-x-0 bottom-0 z-40 flex flex-col',
          'pb-[env(safe-area-inset-bottom)] transition-[height] duration-300 ease-out',
          !isDocked && 'max-h-[90%]',
        )}
      >
        <button
          type="button"
          aria-label={isDocked ? (snap === 'expanded' ? '목록 접기' : '목록 펼치기') : '닫기'}
          onClick={() =>
            isDocked ? setSnap(snap === 'expanded' ? 'collapsed' : 'expanded') : onClose?.()
          }
          className="flex h-6 w-full shrink-0 items-center justify-center"
        >
          <span className="h-1 w-10 rounded-full bg-gray-300" />
        </button>
        {title && <h2 className="text-title-2 px-5 pb-3">{title}</h2>}
        <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-5">{children}</div>
      </section>
    </Overlay>
  )
}
