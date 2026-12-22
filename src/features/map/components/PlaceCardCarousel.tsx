import { useRef } from 'react'
import { cn } from '@/shared/lib/cn'
import type { PlaceCard } from '../types'
import { PlaceCardView, type PlaceCardActions } from './PlaceCardView'

/** 장소 카드들. 여러 장이면 옆으로 넘기고, 옆 카드가 살짝 보여요 (지도-03 · 04) */
export function PlaceCardCarousel({
  cards,
  savedPlaceIds,
  index,
  onIndexChange,
  actions,
}: {
  cards: PlaceCard[]
  /** 위시에 담은 장소 */
  savedPlaceIds: Set<number>
  index: number
  onIndexChange: (index: number) => void
  actions: PlaceCardActions
}) {
  const ref = useRef<HTMLUListElement>(null)
  const many = cards.length > 1

  const cardLeft = (list: HTMLUListElement, i: number) => {
    const item = list.children[i] as HTMLElement
    return item.offsetLeft - (list.clientWidth - item.offsetWidth) / 2
  }

  const onScroll = () => {
    const list = ref.current
    if (!list) return
    const distances = cards.map((_, i) => Math.abs(cardLeft(list, i) - list.scrollLeft))
    const next = distances.indexOf(Math.min(...distances))
    if (next !== index) onIndexChange(next)
  }

  return (
    <ul
      ref={ref}
      onScroll={many ? onScroll : undefined}
      className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex snap-x snap-mandatory [scrollbar-width:none] items-end gap-2 overflow-x-auto px-3 pt-4 pb-3"
    >
      {cards.map((card, i) => (
        <li
          key={`${card.place.placeId}-${card.type}`}
          className={cn(
            'pointer-events-auto shrink-0 snap-center',
            many ? 'w-[calc(100%-1.5rem)]' : 'w-full',
          )}
        >
          <PlaceCardView
            card={card}
            isSaved={savedPlaceIds.has(card.place.placeId)}
            actions={actions}
            pager={
              many && (
                <div className="flex items-center">
                  {cards.map((c, dot) => (
                    <button
                      key={`${c.place.placeId}-${c.type}`}
                      type="button"
                      aria-label={`${cards.length}장 중 ${dot + 1}번째 카드`}
                      aria-current={dot === i || undefined}
                      onClick={() => {
                        const list = ref.current
                        list?.scrollTo({ left: cardLeft(list, dot), behavior: 'smooth' })
                      }}
                      className="flex h-8 items-center px-1"
                    >
                      <span
                        className={cn(
                          'h-1.5 rounded-full',
                          dot === i ? 'w-4 bg-gray-800' : 'w-1.5 bg-gray-300',
                        )}
                      />
                    </button>
                  ))}
                </div>
              )
            }
          />
        </li>
      ))}
    </ul>
  )
}
