import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react'
import { cn } from '@/shared/lib/cn'
import { CloseIcon } from './icons'
import { Overlay } from './Overlay'

export type SheetSnap = 'collapsed' | 'expanded'

export interface BottomSheetProps {
  open: boolean
  onClose?: () => void
  children: ReactNode
  title?: string
  /** 제목 글자 크기. 기본 18px, sm 은 16px (modal) */
  titleSize?: 'md' | 'sm'
  /** 제목 아래 안내 한 줄 (modal) */
  description?: string
  /** 제목 옆 ✕ 버튼 (modal) */
  showClose?: boolean
  /** 아래에 고정되는 버튼 자리. 내용이 길면 가운데만 스크롤돼요 (modal) */
  footer?: ReactNode
  /** 내용만큼 커지다가 멈추는 높이 (modal) */
  maxHeight?: string
  /**
   * 'modal'  : 뒤 배경을 어둡게 하고 바깥을 누르면 닫혀요 (공유 시트, 되는 날 시트 등)
   * 'docked' : 지도 홈처럼 항상 떠 있고 접힘/펼침 2단계만 바뀌어요 (지도-01, 지도-05)
   *            부모(relative) 안쪽 맨 아래에 붙고, 하단 탭은 그 위에 떠 있어요
   */
  mode?: 'modal' | 'docked'
  /** docked 모드의 접힌 높이 / 펼친 높이 */
  collapsedHeight?: number
  expandedHeight?: string
  snap?: SheetSnap
  onSnapChange?: (snap: SheetSnap) => void
}

const DRAG_THRESHOLD = 24 // 이만큼(px) 끌면 다음 단계로 넘어가요

/** 바텀시트 (A · 지도 담당 공통 컴포넌트) */
export function BottomSheet({
  open,
  onClose,
  children,
  title,
  titleSize = 'md',
  description,
  showClose,
  footer,
  maxHeight = '90%',
  mode = 'modal',
  collapsedHeight = 120,
  expandedHeight = '70%',
  snap: controlledSnap,
  onSnapChange,
}: BottomSheetProps) {
  const [innerSnap, setInnerSnap] = useState<SheetSnap>('collapsed')
  const [dragY, setDragY] = useState<number | null>(null) // 끄는 중이면 움직인 거리(아래 +)
  const startY = useRef(0)
  const dragged = useRef(false)

  const isDocked = mode === 'docked'
  const snap = controlledSnap ?? innerSnap
  const expanded = snap === 'expanded'
  const setSnap = (next: SheetSnap) => {
    setInnerSnap(next)
    onSnapChange?.(next)
  }

  // modal 은 ESC 로 닫기
  useEffect(() => {
    if (!open || isDocked) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose?.()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, isDocked, onClose])

  if (!open) return null

  const onPointerDown = (e: PointerEvent<HTMLButtonElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    startY.current = e.clientY
    dragged.current = false
    setDragY(0)
  }
  const onPointerMove = (e: PointerEvent) => {
    if (dragY === null) return
    const dy = e.clientY - startY.current
    if (Math.abs(dy) > 4) dragged.current = true
    setDragY(dy)
  }
  const onPointerUp = () => {
    if (dragY === null) return
    if (isDocked && dragY < -DRAG_THRESHOLD) setSnap('expanded')
    if (dragY > DRAG_THRESHOLD) {
      if (isDocked) setSnap('collapsed')
      else onClose?.()
    }
    setDragY(null)
  }
  const onHandleClick = () => {
    if (dragged.current) {
      dragged.current = false // 끌고 난 뒤의 클릭은 무시해요
      return
    }
    if (isDocked) setSnap(expanded ? 'collapsed' : 'expanded')
    else onClose?.()
  }

  const base = expanded ? expandedHeight : `${collapsedHeight}px`
  const style = isDocked
    ? {
        height: `clamp(${collapsedHeight}px, calc(${base} - ${dragY ?? 0}px), ${expandedHeight})`,
      }
    : { transform: `translateY(${Math.max(0, dragY ?? 0)}px)`, maxHeight }

  const sheet = (
    <section
      role={isDocked ? 'region' : 'dialog'}
      aria-modal={!isDocked || undefined}
      aria-label={title}
      style={style}
      className={cn(
        'rounded-t-sheet bg-bg shadow-tab absolute inset-x-0 bottom-0 flex flex-col',
        isDocked ? 'z-20' : 'z-40 pb-[env(safe-area-inset-bottom)]',
        dragY === null && 'transition-[height,transform] duration-300 ease-out',
      )}
    >
      <button
        type="button"
        aria-label={isDocked ? (expanded ? '목록 접기' : '목록 펼치기') : '닫기'}
        onClick={onHandleClick}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={() => setDragY(null)}
        className="flex h-6 w-full shrink-0 touch-none items-center justify-center"
      >
        <span className="h-1 w-10 rounded-full bg-gray-300" />
      </button>
      {title && !isDocked && (
        <header className="shrink-0 px-5 pb-3">
          <div className="flex items-center gap-2">
            <h2
              className={cn(
                'min-w-0 flex-1 truncate',
                titleSize === 'sm' ? 'text-body-1 font-bold' : 'text-title-3',
              )}
            >
              {title}
            </h2>
            {showClose && (
              <button
                type="button"
                aria-label="닫기"
                onClick={onClose}
                className="-m-1.5 flex size-10 shrink-0 items-center justify-center"
              >
                <span className="flex size-7 items-center justify-center rounded-full bg-gray-100">
                  <CloseIcon className="size-4 text-gray-700" />
                </span>
              </button>
            )}
          </div>
          {description && <p className="text-body-2 mt-1 text-gray-700">{description}</p>}
        </header>
      )}
      <div
        className={cn(
          'min-h-0 flex-1',
          isDocked ? 'px-6' : 'px-5',
          isDocked && !expanded ? 'overflow-hidden' : 'overflow-y-auto pb-5',
        )}
      >
        {children}
      </div>
      {footer && !isDocked && <div className="shrink-0 px-4 pt-3 pb-5">{footer}</div>}
    </section>
  )

  if (isDocked) return sheet
  return (
    <Overlay>
      <div aria-hidden className="absolute inset-0 z-40 bg-black/40" onClick={onClose} />
      {sheet}
    </Overlay>
  )
}
