import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router'
import {
  useGroups,
  useNearbyPlaces,
  usePlaceEntries,
  useRestoreWish,
  useSavedPlaces,
  useSaveWishes,
  useToggleLike,
} from '@/features/map/api/places'
import { GroupFilterSheet } from '@/features/map/components/GroupFilterSheet'
import { LocationOffSheet } from '@/features/map/components/LocationOffSheet'
import {
  LIST_SHEET_HEIGHT,
  MapListSheet,
  type ListTab,
} from '@/features/map/components/MapListSheet'
import { MapPins } from '@/features/map/components/MapPins'
import { MapTopBar } from '@/features/map/components/MapTopBar'
import {
  MapMarker,
  MapView,
  type MapFocus,
  type MapViewState,
} from '@/features/map/components/MapView'
import { MyLocationButton } from '@/features/map/components/MyLocationButton'
import { PlaceCardCarousel } from '@/features/map/components/PlaceCardCarousel'
import { RecordLinks, type PlaceCardActions } from '@/features/map/components/PlaceCardView'
import { WishSheet } from '@/features/map/components/WishSheet'
import { NEARBY_MIN_ZOOM } from '@/features/map/constants'
import { useCurrentPosition } from '@/features/map/hooks/useCurrentPosition'
import { cardsAtSpot, cardsOf, visibleCards } from '@/features/map/lib/cards'
import { toLists } from '@/features/map/lib/lists'
import { emptyFilterMessage } from '@/features/map/lib/messages'
import { spotKey, toPinSpots } from '@/features/map/lib/pins'
import { useMapFilterStore, type MapFilter } from '@/features/map/store'
import type { PlaceCard, PlaceEntry, PlaceGroup, PlaceRecord } from '@/features/map/types'
import type { Place } from '@/shared/types'
import { BottomSheet, toast, type SheetSnap } from '@/shared/ui'

/** 열린 카드. 핀을 누르면 그 자리의 카드 전부, 목록에서 누르면 그 기록 카드 1장만 보여줘요 */
interface Selection {
  entries: PlaceEntry[]
  only?: PlaceRecord
  index: number // 보고 있는 카드
}

const NO_ENTRIES: PlaceEntry[] = []

const recordId = (r: PlaceRecord) =>
  r.type === 'WISH' ? `w${r.wishId}` : r.type === 'MOMENT' ? r.momentId : r.appointmentId

/** 목록에서 누른 기록 하나만 담은 카드 */
const singleCard = (entries: PlaceEntry[], only: PlaceRecord): PlaceCard[] =>
  entries.flatMap(({ place, records }) => {
    const record = records.find((r) => recordId(r) === recordId(only))
    return record ? cardsOf({ place, records: [record] }) : []
  })

const cardsOfSelection = ({ entries, only }: Selection, filter: MapFilter) =>
  only ? singleCard(entries, only) : cardsAtSpot(entries, filter)

// TODO: 지도-08(A), 약속-01 · 02(B) 화면이 생기면 연결해요
const notReady = () => toast('아직 준비 중인 기능이에요')

/**
 * 지도 홈 (지도-01 ~ 05)
 * 핀 · 카드 · 정렬 규칙은 features/map/lib 에 있고, 여기서는 화면을 이어 붙여요.
 */
export default function MapPage() {
  const navigate = useNavigate()

  // ── 데이터 ──
  const [view, setView] = useState<MapViewState | null>(null)
  const filter = useMapFilterStore()
  const groups = useGroups()
  const saved = useSavedPlaces()
  const showNearby = (view?.zoom ?? 0) >= NEARBY_MIN_ZOOM && filter.kind === 'all'
  const nearby = useNearbyPlaces(view?.bounds ?? null, showNearby)
  const like = useToggleLike()
  const saveWishes = useSaveWishes()
  const restoreWish = useRestoreWish()

  const savedEntries = saved.data ?? NO_ENTRIES
  const entries = useMemo(() => {
    if (!showNearby || !nearby.data) return savedEntries
    const savedIds = new Set(savedEntries.map((entry) => entry.place.placeId))
    const others = nearby.data.filter((place) => !savedIds.has(place.placeId))
    return [...savedEntries, ...others.map((place) => ({ place, records: [] }))]
  }, [savedEntries, nearby.data, showNearby])

  const spots = useMemo(() => toPinSpots(entries, filter), [entries, filter])
  const lists = useMemo(
    () => saved.data && toLists(saved.data, filter.groupId),
    [saved.data, filter.groupId],
  )
  const wishedPlaceIds = useMemo(
    () =>
      new Set(
        savedEntries
          .filter((entry) => entry.records.some((r) => r.type === 'WISH'))
          .map((entry) => entry.place.placeId),
      ),
    [savedEntries],
  )

  // 자동으로 한 번 더 시도한 뒤에도 실패하면 토스트 (P-예외-09). 전에 받은 핀은 그대로 둬요
  const { isError, errorUpdatedAt, refetch } = saved
  useEffect(() => {
    if (isError)
      toast('저장한 핀을 불러오지 못했어요', { label: '다시 시도', onClick: () => refetch() })
  }, [isError, errorUpdatedAt, refetch])

  // ── 카드 ──
  const [selection, setSelection] = useState<Selection | null>(null)
  const [allRowsOf, setAllRowsOf] = useState<PlaceCard | null>(null)
  const cardEntries = usePlaceEntries(selection?.entries ?? NO_ENTRIES)
  const cards = selection ? cardsOfSelection({ ...selection, entries: cardEntries }, filter) : []
  const cardIndex = Math.min(selection?.index ?? 0, cards.length - 1)
  const currentCard = cards[cardIndex] as PlaceCard | undefined

  const setCardIndex = (index: number) => setSelection((now) => now && { ...now, index })
  const openCard = (next: Omit<Selection, 'index'>) => setSelection({ ...next, index: 0 })
  const closeCard = useCallback(() => setSelection(null), [])

  // 토스트가 시트나 카드를 가리지 않게 그 위에 띄워요. 화면을 나가면 원래 위치로
  const hasCard = currentCard !== undefined
  useEffect(() => {
    const root = document.documentElement.style
    root.setProperty('--toast-bottom', hasCard ? '20rem' : '10rem')
    return () => void root.removeProperty('--toast-bottom')
  }, [hasCard])

  // ── 내 위치 ──
  const { status, position, locate } = useCurrentPosition()
  const [focus, setFocus] = useState<MapFocus>()
  const [locationOff, setLocationOff] = useState(false)

  // 처음 한 번: 지도는 서울시청으로 먼저 보여주고, 위치를 받으면 내 위치로 옮겨요 (P-지도-01)
  useEffect(() => {
    locate().then(({ position: pos }) => pos && setFocus({ ...pos }))
  }, [locate])

  const goToMyPosition = async () => {
    const { position: pos, error } = await locate()
    if (pos) setFocus({ ...pos })
    else if (error === 'denied') setLocationOff(true)
    else toast('내 위치를 찾을 수 없어요')
  }

  // ── 필터 ──
  const [groupsOpen, setGroupsOpen] = useState(false)
  const group = groups.data?.find((g) => g.id === filter.groupId)

  const changeFilter = (change: Partial<MapFilter>) => {
    if (change.kind && change.kind !== 'all' && groups.data?.length === 0) {
      toast('먼저 모임을 만들거나 초대 코드로 들어가 주세요')
      return
    }
    useMapFilterStore.setState(change)
    const next = { kind: filter.kind, place: filter.place, groupId: filter.groupId, ...change }

    // 맞는 저장 장소가 없으면 필터는 그대로 두고 알려만 줘요
    const isFiltered = next.kind !== 'all' || next.place !== null || next.groupId !== null
    if (isFiltered && saved.data?.every((entry) => !visibleCards(entry, next).length)) {
      const nextGroup = groups.data?.find((g) => g.id === next.groupId)
      toast(emptyFilterMessage(next, nextGroup?.name))
    }
    // 열린 카드가 필터에 가려지면 닫아요
    if (selection && !cardsAtSpot(cardEntries, next).length) closeCard()
    setCardIndex(0)
  }

  // ── 목록 ──
  const [snap, setSnap] = useState<SheetSnap>('collapsed')
  const [tab, setTab] = useState<ListTab>('wish')

  /** 목록에서 누르면 그 핀으로 옮기고 카드를 열어요. 필터에 가려진 핀이면 가린 필터만 풀어요 (지도-05) */
  const selectFromList = (place: Place, record: PlaceRecord) => {
    if (filter.kind !== 'all' && filter.kind !== tab) filter.setKind('all')
    if (filter.place && filter.place !== place.category) filter.setPlace(null)
    openCard({
      entries: savedEntries.filter((e) => e.place.placeId === place.placeId),
      only: record,
    })
    setFocus({ lat: place.lat, lng: place.lng, minZoom: 16, offsetY: 90 })
  }

  // ── 위시에 저장 (위시-01) ──
  const [wishCard, setWishCard] = useState<PlaceCard | null>(null)

  const openWishSheet = (card: PlaceCard) => {
    if (groups.data?.length === 0) toast('먼저 모임을 만들거나 초대 코드로 들어가 주세요')
    else setWishCard(card)
  }

  /** 저장한 뒤 카드를 맞춰요. 보던 카드는 그대로, 없어졌으면 다음(없으면 이전) 카드, 남은 게 없으면 닫아요 */
  const updateCards = (saved: PlaceCard, records: PlaceRecord[]) => {
    if (!selection) return
    const { placeId } = saved.place
    const next: Selection = {
      ...selection,
      entries: records.length
        ? cardEntries.map((e) => (e.place.placeId === placeId ? { ...e, records } : e))
        : cardEntries.filter((e) => e.place.placeId !== placeId),
    }
    const nextCards = cardsOfSelection(next, filter)
    if (!nextCards.length) return closeCard()
    const type = saved.type === 'none' ? 'wish' : saved.type
    const same = nextCards.findIndex((c) => c.place.placeId === placeId && c.type === type)
    setSelection({ ...next, index: same < 0 ? Math.min(cardIndex, nextCards.length - 1) : same })
  }

  const saveWishCard = (card: PlaceCard, groupIds: string[], removed: PlaceGroup[]) => {
    const { place } = card
    const before = selection
    // 토스트의 [되돌리기] : 그 모임에 다시 담고, 닫혔던 카드도 다시 열어요
    const undo = (groupId: string) =>
      restoreWish.mutate(
        { place, groupId },
        { onSuccess: () => setSelection((open) => open ?? before) },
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
    onClose: closeCard, // 목록에서 들어왔으면 펼쳐진 목록이, 핀으로 들어왔으면 접힌 시트가 다시 보여요
    onWish: openWishSheet,
    onShare: notReady,
    onLike: (wish) => like.mutate(wish),
    onMakeAppointment: notReady,
    onOpenRecord: (record) =>
      record.type === 'MOMENT' ? navigate(`/moments/${record.momentId}`) : notReady(),
    onShowAll: setAllRowsOf,
  }

  return (
    <div className="relative h-full w-full overflow-hidden">
      <MapView focus={focus} onViewChange={setView} onMapClick={closeCard}>
        <MapPins
          spots={spots}
          selected={
            currentCard
              ? { spotKey: spotKey(currentCard.place), placeId: currentCard.place.placeId }
              : null
          }
          onSelect={(spot) => {
            setSnap('collapsed')
            openCard({
              entries: spot.placeIds.flatMap((id) => entries.filter((e) => e.place.placeId === id)),
            })
          }}
        />
        {position && (
          <MapMarker position={position} zIndex={0} title="내 위치">
            <span className="bg-blue-normal shadow-float block size-4 rounded-full border-2 border-white" />
          </MapMarker>
        )}
      </MapView>

      <MapTopBar
        filter={filter}
        group={group}
        onChange={changeFilter}
        onOpenGroups={() => {
          // TODO: 모임이 없을 때는 0-12(모임 선택 · 모임 없음) 화면으로
          if (groups.data?.length) setGroupsOpen(true)
          else if (groups.data) toast('먼저 모임을 만들거나 초대 코드로 들어가 주세요')
          else groups.refetch()
        }}
      />

      {currentCard ? (
        <PlaceCardCarousel
          key={selection?.entries.map((e) => e.place.placeId).join()}
          cards={cards}
          savedPlaceIds={wishedPlaceIds}
          index={cardIndex}
          onIndexChange={setCardIndex}
          actions={actions}
        />
      ) : (
        <>
          <div className="absolute right-4" style={{ bottom: LIST_SHEET_HEIGHT + 16 }}>
            <MyLocationButton loading={status === 'locating'} onClick={goToMyPosition} />
          </div>
          <MapListSheet
            snap={snap}
            onSnapChange={setSnap}
            tab={tab}
            onTabChange={setTab}
            lists={lists}
            isError={isError}
            isRetrying={saved.isFetching}
            onRetry={() => refetch()}
            onSelect={selectFromList}
          />
        </>
      )}

      <GroupFilterSheet
        open={groupsOpen}
        groups={groups.data ?? []}
        selectedId={filter.groupId}
        onSelect={(groupId) => {
          setGroupsOpen(false)
          if (groupId !== filter.groupId) changeFilter({ groupId })
        }}
        onClose={() => setGroupsOpen(false)}
      />
      {wishCard && (
        <WishSheet
          place={wishCard.place}
          saving={saveWishes.isPending}
          onSave={(groupIds, removed) => saveWishCard(wishCard, groupIds, removed)}
          onClose={() => setWishCard(null)}
        />
      )}
      {locationOff && <LocationOffSheet onClose={() => setLocationOff(false)} />}
      <BottomSheet
        open={allRowsOf !== null}
        onClose={() => setAllRowsOf(null)}
        title={allRowsOf?.place.name}
      >
        {(allRowsOf?.type === 'appointment' || allRowsOf?.type === 'moment') && (
          <RecordLinks rows={allRowsOf.rows} onOpen={actions.onOpenRecord} />
        )}
      </BottomSheet>
    </div>
  )
}
