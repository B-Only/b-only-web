import type { ReactNode } from 'react'
import { createPortal } from 'react-dom'

export const OVERLAY_ROOT_ID = 'overlay-root'

/**
 * 바텀시트·모달을 화면 틀(AppFrame)의 고정 레이어에 띄워요.
 * 스크롤 영역 안에 그리면 스크롤한 만큼 시트 위치가 밀리기 때문이에요.
 */
export function Overlay({ children }: { children: ReactNode }) {
  const root = document.getElementById(OVERLAY_ROOT_ID) ?? document.body
  return createPortal(children, root)
}
