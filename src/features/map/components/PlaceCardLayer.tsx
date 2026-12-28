import type { ReactNode } from 'react'
import { BottomSheet } from '@/shared/ui'
import type { PlaceCardsState } from '../hooks/usePlaceCards'
import { PlaceCardCarousel } from './PlaceCardCarousel'
import { RecordLinks, WishRows } from './PlaceCardView'
import { ShareSheet } from './ShareSheet'
import { WishSheet } from './WishSheet'

/** 카드마다 높이가 달라서, 화면 아래에서 카드 위까지의 높이를 재서 토스트 자리에 써요 (usePlaceCards) */
const measureCardTop = (element: HTMLDivElement) => {
  const root = document.documentElement.style
  const observer = new ResizeObserver(() => {
    const top = element.offsetHeight + parseFloat(getComputedStyle(element).bottom)
    root.setProperty('--card-top', `${top}px`)
  })
  observer.observe(element)
  return () => {
    observer.disconnect()
    root.removeProperty('--card-top')
  }
}

const SHEET_ROW = 'h-14 border-b border-line' // 전체 목록 시트의 한 줄 (1-7-5-1, 1-10-1-1, 1-10-3-1)

/** 열린 장소 카드와, 카드에서 여는 시트들. 지도 홈과 검색 지도가 같이 써요 */
export function PlaceCardLayer({
  state,
  above,
}: {
  state: PlaceCardsState
  /** 카드 바로 위 오른쪽에 둘 것 (검색 지도의 내 위치 버튼) */
  above?: ReactNode
}) {
  const { selection, cards, index, setIndex, actions, wishedPlaceIds } = state
  const { wishSheet, shareSheet, allRows } = state
  const rowsCard = allRows.card
  const wishCard = wishSheet.card
  const shareCard = shareSheet.card

  return (
    <>
      {cards.length > 0 && (
        <div
          ref={measureCardTop}
          className="pointer-events-none absolute inset-x-0 bottom-(--bottom-tab-space,0px) z-20"
        >
          {above && <div className="pointer-events-auto ml-auto w-fit pr-8">{above}</div>}
          <PlaceCardCarousel
            key={selection?.entries.map((e) => e.place.placeId).join()}
            cards={cards}
            savedPlaceIds={wishedPlaceIds}
            index={index}
            onIndexChange={setIndex}
            actions={actions}
          />
        </div>
      )}
      {wishCard && (
        <WishSheet
          place={wishCard.place}
          saving={wishSheet.saving}
          onSave={(groupIds, removed) => wishSheet.save(wishCard, groupIds, removed)}
          onClose={wishSheet.close}
        />
      )}
      {shareCard && (
        <ShareSheet
          sending={shareSheet.sending}
          onSend={(group) => shareSheet.send(shareCard, group)}
          onClose={shareSheet.close}
        />
      )}
      {rowsCard && (
        <BottomSheet open onClose={allRows.close} title={rowsCard.place.name} showClose>
          {rowsCard.type === 'wish' && (
            <WishRows rows={rowsCard.rows} rowClassName={SHEET_ROW} onLike={actions.onLike} />
          )}
          {(rowsCard.type === 'plan' || rowsCard.type === 'moment') && (
            <RecordLinks
              rows={rowsCard.rows}
              rowClassName={SHEET_ROW}
              onOpen={actions.onOpenRecord}
            />
          )}
        </BottomSheet>
      )}
    </>
  )
}
