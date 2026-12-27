import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router'
import type { Group, PlaceCardType } from '@/shared/types'
import { toast } from '@/shared/ui'
import {
  useGroups,
  usePlaceEntries,
  useRestoreWish,
  useSavedPlaces,
  useSaveWishes,
  useToggleLike,
} from '../api/places'
import { useSharePlace } from '../api/share'
import type { PlaceCardActions } from '../components/PlaceCardView'
import { cardsAtSpot, cardsOf, keepWishOrder, wishOrderOf } from '../lib/cards'
import { spotKey } from '../lib/pins'
import type { MapFilter } from '../store'
import type { PlaceCard, PlaceEntry, PlaceGroup, PlaceRecord } from '../types'

/** 열린 카드 */
export interface Selection {
  /** 핀을 누르면 그 자리의 장소 전부 */
  entries: PlaceEntry[]
  /** 목록에서 누르면 그 기록 카드 1장만 */
  record?: PlaceRecord
  /** 검색처럼 다른 화면에서 장소를 눌러 들어오면 카드 1장만 (P-지도-06) */
  single?: boolean
  /** single 일 때 보여줄 카드 종류. 그 카드가 없으면 남은 카드 중 첫 번째 */
  cardType?: PlaceCardType
  index: number // 보고 있는 카드
}

const NO_ENTRIES: PlaceEntry[] = []

/** 열 때 위시 줄 순서를 함께 정해 둬요 */
type OpenSelection = Selection & { wishOrder: number[] }
const withWishOrder = (selection: Selection): OpenSelection => ({
  ...selection,
  wishOrder: wishOrderOf(selection.entries),
})

/** ID 가 전부 숫자라 종류를 앞에 붙여요. 약속 1번과 모먼트 1번이 헷갈리지 않게요 */
const recordId = (r: PlaceRecord) =>
  `${r.type}-${r.type === 'WISH' ? r.wishId : r.type === 'MOMENT' ? r.momentId : r.planId}`

function cardsOfSelection(selection: Selection, filter: MapFilter): PlaceCard[] {
  const { entries, record, single, cardType } = selection
  if (record) {
    return entries.flatMap(({ place, records }) => {
      const latest = records.find((r) => recordId(r) === recordId(record))
      return latest ? cardsOf({ place, records: [latest] }) : []
    })
  }
  const cards = cardsAtSpot(entries, filter)
  if (!single) return cards
  const card = cards.find((c) => c.type === cardType) ?? cards[0]
  return card ? [card] : []
}

// TODO: 약속-01 · 02(B) 화면이 생기면 연결해요
const notReady = () => toast('아직 준비 중인 기능이에요')

/**
 * 장소 카드의 상태와 할 일 (지도-04, 위시-01). 지도 홈과 검색 지도가 같이 써요.
 * 화면에는 <PlaceCardLayer state={...} /> 로 그려요.
 */
export function usePlaceCards(filter: MapFilter, initial: Selection | null = null) {
  const navigate = useNavigate()
  const groups = useGroups()
  const saved = useSavedPlaces()
  const like = useToggleLike()
  const saveWishes = useSaveWishes()
  const restoreWish = useRestoreWish()
  const sharePlace = useSharePlace()

  const [selection, setSelection] = useState(() => initial && withWishOrder(initial))
  const [wishCard, setWishCard] = useState<PlaceCard | null>(null)
  const [shareCard, setShareCard] = useState<PlaceCard | null>(null)
  const [showAllRows, setShowAllRows] = useState(false)

  const entries = usePlaceEntries(selection?.entries ?? NO_ENTRIES)
  const cards = selection
    ? cardsOfSelection({ ...selection, entries }, filter).map((card) =>
        keepWishOrder(card, selection.wishOrder),
      )
    : []
  const index = Math.min(selection?.index ?? 0, cards.length - 1)
  const current = cards[index] as PlaceCard | undefined

  const setIndex = (next: number) => setSelection((now) => now && { ...now, index: next })
  const open = (next: Omit<Selection, 'index'>) =>
    setSelection(withWishOrder({ ...next, index: 0 }))
  const close = useCallback(() => {
    setSelection(null)
    setShowAllRows(false)
  }, [])

  /** 위시에 담은 장소 → 카드의 위시 버튼이 채워져요 */
  const wishedPlaceIds = useMemo(
    () =>
      new Set(
        saved.data
          ?.filter((entry) => entry.records.some((r) => r.type === 'WISH'))
          .map((entry) => entry.place.placeId),
      ),
    [saved.data],
  )

  // 토스트가 시트나 카드를 가리지 않게 그 위에 띄워요. 화면을 나가면 원래 위치로
  const toastBottom = shareCard
    ? 'calc(100% - 172px)'
    : current
      ? 'var(--card-top, 22rem)'
      : '11rem'
  useEffect(() => {
    const root = document.documentElement.style
    root.setProperty('--toast-bottom', toastBottom)
    return () => void root.removeProperty('--toast-bottom')
  }, [toastBottom])

  /** 모임이 있어야 할 수 있는 일. 없으면 안내만 해요 */
  const withGroup = (action: (card: PlaceCard) => void) => (card: PlaceCard) => {
    if (groups.data?.length === 0) toast('먼저 모임을 만들거나 초대 코드로 들어가 주세요')
    else action(card)
  }

  // ── 위시에 저장 (위시-01) ──

  /** 저장한 뒤 카드를 맞춰요. 보던 카드는 그대로, 없어졌으면 다음(없으면 이전) 카드, 남은 게 없으면 닫아요 */
  const updateCards = (card: PlaceCard, records: PlaceRecord[]) => {
    if (!selection) return
    const { placeId } = card.place
    const next: OpenSelection = {
      ...selection,
      entries: records.length
        ? entries.map((e) => (e.place.placeId === placeId ? { ...e, records } : e))
        : entries.filter((e) => e.place.placeId !== placeId),
    }
    const nextCards = cardsOfSelection(next, filter)
    if (!nextCards.length) return close()
    const type = card.type === 'basic' ? 'wish' : card.type
    const same = nextCards.findIndex((c) => c.place.placeId === placeId && c.type === type)
    setSelection({ ...next, index: same < 0 ? Math.min(index, nextCards.length - 1) : same })
  }

  const saveWish = (card: PlaceCard, groupIds: number[], removed: PlaceGroup[]) => {
    const { place } = card
    const before = selection
    // 토스트의 [되돌리기] : 그 모임에 다시 담고, 닫혔던 카드도 다시 열어요
    const undo = (groupId: number) =>
      restoreWish.mutate(
        { place, groupId },
        { onSuccess: () => setSelection((now) => now ?? before) },
      )

    saveWishes.mutate(
      { place, groupIds },
      {
        onSuccess: (records) => {
          updateCards(card, records)
          for (const g of removed)
            toast(`${g.name} 위시에서 뺐어요`, {
              label: '되돌리기',
              onClick: () => undo(g.groupId),
            })
        },
        onSettled: () => setWishCard(null), // 실패해도 카드는 열린 채로 원래대로 보여요
      },
    )
  }

  const actions: PlaceCardActions = {
    onClose: close,
    onWish: withGroup(setWishCard),
    onShare: withGroup(setShareCard),
    onLike: (wish) => like.mutate(wish),
    onMakePlan: notReady,
    onOpenRecord: (record) =>
      record.type === 'MOMENT' ? navigate(`/moments/${record.momentId}`) : notReady(),
    onShowAll: () => setShowAllRows(true), // 보고 있는 카드의 전체 목록
  }

  return {
    selection,
    cards,
    index,
    setIndex,
    open,
    close,
    actions,
    wishedPlaceIds,
    /** 지도에서 크게 보여줄 핀 */
    selectedPin: current && { spotKey: spotKey(current.place), placeId: current.place.placeId },
    /** 이 필터를 켜면 열린 카드가 모두 가려지는지 */
    isHiddenBy: (next: MapFilter) => selection !== null && !cardsAtSpot(entries, next).length,
    wishSheet: {
      card: wishCard,
      saving: saveWishes.isPending,
      save: saveWish,
      close: () => setWishCard(null),
    },
    shareSheet: {
      card: shareCard,
      sending: sharePlace.isPending,
      // 실패하면 시트와 고른 채팅방을 그대로 둬서 다시 보낼 수 있어요 (1-7-7b)
      send: (card: PlaceCard, group: Group) =>
        sharePlace.mutate({ card, group }, { onSuccess: () => setShareCard(null) }),
      close: () => setShareCard(null),
    },
    allRows: {
      card: showAllRows && current ? current : null,
      close: () => setShowAllRows(false),
    },
  }
}

export type PlaceCardsState = ReturnType<typeof usePlaceCards>
