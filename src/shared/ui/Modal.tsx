import { useEffect, type ReactNode } from 'react'
import { Button } from './Button'
import { Overlay } from './Overlay'

export interface ModalProps {
  open: boolean
  onClose: () => void
  title?: string
  children?: ReactNode
  footer?: ReactNode
}

/** 가운데 뜨는 창 (B 담당 공통 컴포넌트) */
export function Modal({ open, onClose, title, children, footer }: ModalProps) {
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null

  return (
    <Overlay>
      <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/40 px-8">
        <div aria-hidden className="absolute inset-0" onClick={onClose} />
        <div
          role="dialog"
          aria-modal
          aria-label={title}
          className="rounded-card bg-bg shadow-card relative w-full max-w-sm p-5"
        >
          {title && <h2 className="text-title-2 mb-2">{title}</h2>}
          {children && <div className="text-body-2 text-gray-600">{children}</div>}
          {footer && <div className="mt-5 flex gap-2">{footer}</div>}
        </div>
      </div>
    </Overlay>
  )
}

export interface ConfirmDialogProps {
  open: boolean
  title: string
  description?: string
  confirmText?: string
  cancelText?: string
  danger?: boolean
  loading?: boolean
  onConfirm: () => void
  onCancel: () => void
}

/** 최종 확인 창. 예: [약속 취소] (약속-02), [채팅방 나가기] (채팅-05) */
export function ConfirmDialog({
  open,
  title,
  description,
  confirmText = '확인',
  cancelText = '취소',
  danger,
  loading,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  return (
    <Modal
      open={open}
      onClose={onCancel}
      title={title}
      footer={
        <>
          <Button variant="secondary" size="md" fullWidth onClick={onCancel} disabled={loading}>
            {cancelText}
          </Button>
          <Button
            variant={danger ? 'danger' : 'primary'}
            size="md"
            fullWidth
            loading={loading}
            onClick={onConfirm}
          >
            {confirmText}
          </Button>
        </>
      }
    >
      {description}
    </Modal>
  )
}
