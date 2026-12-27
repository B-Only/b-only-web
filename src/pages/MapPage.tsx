import { useEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { useGroups, useNearbyPlaces, useSavedPlaces } from '@/features/map/api/places'
import { GroupFilterSheet } from '@/features/map/components/GroupFilterSheet'
import { LocationOffSheet } from '@/features/map/components/LocationOffSheet'
import {
  LIST_SHEET_HEIGHT,
  MapListSheet,
  type ListTab,
} from '@/features/map/components/MapListSheet'
import { MapPins } from '@/features/map/components/MapPins'
import { MapTopBar } from '@/features/map/components/MapTopBar'
import { MapView, type MapFocus, type MapViewState } from '@/features/map/components/MapView'
import { MyLocationButton } from '@/features/map/components/MyLocationButton'
import { MyLocationMarker } from '@/features/map/components/MyLocationMarker'
import { PlaceCardLayer } from '@/features/map/components/PlaceCardLayer'
import { NEARBY_MIN_ZOOM, PLACE_ZOOM } from '@/features/map/constants'
import { useMyLocation } from '@/features/map/hooks/useMyLocation'
import { usePlaceCards } from '@/features/map/hooks/usePlaceCards'
import { visibleCards } from '@/features/map/lib/cards'
import { toLists } from '@/features/map/lib/lists'
import { emptyFilterMessage } from '@/features/map/lib/messages'
import { toPinSpots } from '@/features/map/lib/pins'
import { useLastViewStore, useMapFilterStore, type MapFilter } from '@/features/map/store'
import type { MapPageState, PlaceEntry, PlaceRecord } from '@/features/map/types'
import type { Place } from '@/shared/types'
import { toast, type SheetSnap } from '@/shared/ui'

const NO_ENTRIES: PlaceEntry[] = []

/** 장소를 카드 위로 보이게 옮겨요 */
const focusOnPlace = ({ lat, lng }: Place): MapFocus => ({
  lat,
  lng,
  minZoom: PLACE_ZOOM,
  offsetY: 90,
})

/**
 * 지도 홈 (지도-01 ~ 05)
 * 핀 · 카드 · 정렬 규칙은 features/map/lib 에 있고, 여기서는 화면을 이어 붙여요.
 */
export default function MapPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { openPlace, cardType } = (location.state ?? {}) as MapPageState

  // ── 데이터 ──
  const [view, setView] = useState<MapViewState | null>(null)
  const filter = useMapFilterStore()
  const groups = useGroups()
  const saved = useSavedPlaces()
  const showNearby = (view?.zoom ?? 0) >= NEARBY_MIN_ZOOM && filter.kind === 'all'
  const nearby = useNearbyPlaces(view?.bounds ?? null, showNearby)
  const cards = usePlaceCards(
    filter,
    openPlace ? { entries: [openPlace], single: true, cardType, index: 0 } : null,
  )

  const savedEntries = saved.data ?? NO_ENTRIES
  const openEntries = cards.selection?.entries
  const entries = useMemo(() => {
    const ids = new Set(savedEntries.map((entry) => entry.place.placeId))
    const others: PlaceEntry[] = []
    const addOther = (place: Place) => {
      if (ids.has(place.placeId)) return
      ids.add(place.placeId)
      others.push({ place, records: [] })
    }
    openEntries?.forEach((entry) => addOther(entry.place)) // 카드가 열린 곳은 확대하지 않아도 핀이 보여요
    if (showNearby) nearby.data?.forEach(addOther)
    return [...savedEntries, ...others]
  }, [savedEntries, openEntries, nearby.data, showNearby])

  const spots = useMemo(() => toPinSpots(entries, filter), [entries, filter])
  const lists = useMemo(
    () => saved.data && toLists(saved.data, filter.groupId),
    [saved.data, filter.groupId],
  )

  // 자동으로 한 번 더 시도한 뒤에도 실패하면 토스트 (P-예외-09). 전에 받은 핀은 그대로 둬요
  const { isError, errorUpdatedAt, refetch } = saved
  useEffect(() => {
    // 인터넷이 끊긴 거면 지도 자리에 안내가 떠 있어서 토스트는 띄우지 않아요
    if (isError && navigator.onLine)
      toast('저장한 핀을 불러오지 못했어요', { label: '다시 시도', onClick: () => refetch() })
  }, [isError, errorUpdatedAt, refetch])

  // ── 지도 위치 ──
  const [focus, setFocus] = useState(() => openPlace && focusOnPlace(openPlace.place))
  const [isFirstVisit] = useState(() => !openPlace && !useLastViewStore.getState().view)
  const my = useMyLocation((pos) => setFocus({ ...pos }))

  // 처음 한 번: 지도는 서울시청으로 먼저 보여주고, 위치를 받으면 내 위치로 옮겨요 (P-지도-01)
  // 검색이나 다른 탭에 다녀왔으면 보던 자리를 그대로 두고 내 위치 점만 찍어요
  const { locate } = my
  useEffect(() => {
    locate().then(({ position: pos }) => pos && isFirstVisit && setFocus({ ...pos }))
  }, [locate, isFirstVisit])

  // 한 번 연 장소는 주소 기록에서 지워서, 새로고침할 때 다시 열리지 않게 해요
  useEffect(() => {
    if (openPlace) navigate('/map', { replace: true, state: null })
  }, [openPlace, navigate])

  // ── 필터 ──
  const [groupsOpen, setGroupsOpen] = useState(false)
  const group = groups.data?.find((g) => g.groupId === filter.groupId)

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
      const nextGroup = groups.data?.find((g) => g.groupId === next.groupId)
      toast(emptyFilterMessage(next, nextGroup?.name))
    }
    // 열린 카드가 필터에 가려지면 닫아요
    if (cards.isHiddenBy(next)) cards.close()
    else cards.setIndex(0)
  }

  // ── 목록 ──
  const [snap, setSnap] = useState<SheetSnap>('collapsed')
  const [tab, setTab] = useState<ListTab>('wish')

  /** 목록에서 누르면 그 핀으로 옮기고 카드를 열어요. 필터에 가려진 핀이면 가린 필터만 풀어요 (지도-05) */
  const selectFromList = (place: Place, record: PlaceRecord) => {
    const kindHides = filter.kind !== 'all' && filter.kind !== tab
    const placeHides = filter.place !== null && filter.place !== place.category
    if (kindHides) filter.setKind('all')
    if (placeHides) filter.setPlace(null)
    if (kindHides || placeHides) toast('필터를 풀고 선택한 장소를 보여드려요')
    cards.open({
      entries: savedEntries.filter((e) => e.place.placeId === place.placeId),
      record,
    })
    setFocus(focusOnPlace(place))
  }

  return (
    <div className="absolute inset-0 overflow-hidden">
      <MapView
        focus={focus}
        coveredBottom={cards.cards.length ? 0 : LIST_SHEET_HEIGHT}
        onViewChange={setView}
        // 지도 빈 곳을 누르면 카드가 있으면 카드를 닫고, 없으면 펼친 목록을 접어요
        onMapClick={cards.cards.length ? cards.close : () => setSnap('collapsed')}
      >
        <MapPins
          spots={spots}
          selected={cards.selectedPin}
          showCategory={filter.place !== null}
          onSelect={(spot) => {
            setSnap('collapsed')
            cards.open({
              entries: spot.placeIds.flatMap((id) => entries.filter((e) => e.place.placeId === id)),
            })
          }}
        />
        {my.position && <MyLocationMarker position={my.position} />}
      </MapView>

      <MapTopBar
        filter={filter}
        group={group}
        onChange={changeFilter}
        onOpenGroups={() => {
          if (groups.data) setGroupsOpen(true)
          else groups.refetch()
        }}
      />

      {/* 카드를 닫으면 목록에서 들어왔을 때는 펼쳐진 목록이, 핀으로 들어왔을 때는 접힌 시트가 다시 보여요 */}
      {cards.cards.length === 0 && (
        <>
          <div className="absolute right-8" style={{ bottom: LIST_SHEET_HEIGHT + 16 }}>
            <MyLocationButton loading={my.locating} onClick={my.goToMyPosition} />
          </div>
          <MapListSheet
            snap={snap}
            onSnapChange={setSnap}
            tab={tab}
            onTabChange={setTab}
            lists={lists}
            hasNoGroup={groups.data?.length === 0}
            isError={isError}
            isRetrying={saved.isFetching}
            onRetry={() => refetch()}
            onSelect={selectFromList}
            onLike={cards.actions.onLike}
          />
        </>
      )}
      <PlaceCardLayer state={cards} />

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
      {my.offSheetOpen && <LocationOffSheet onClose={my.closeOffSheet} />}
    </div>
  )
}
