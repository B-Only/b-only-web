import { useMemo, useState } from 'react'
import { Navigate, useNavigate, useSearchParams } from 'react-router'
import { useSearchPlaces } from '@/features/map/api/places'
import { ClearIcon, NoResultArt } from '@/features/map/components/icons'
import { LocationOffSheet } from '@/features/map/components/LocationOffSheet'
import { MapPins } from '@/features/map/components/MapPins'
import { MapView, type MapFocus } from '@/features/map/components/MapView'
import { MyLocationButton } from '@/features/map/components/MyLocationButton'
import { MyLocationMarker } from '@/features/map/components/MyLocationMarker'
import { PlaceCardLayer } from '@/features/map/components/PlaceCardLayer'
import { SearchBar } from '@/features/map/components/SearchBar'
import { useMyLocation } from '@/features/map/hooks/useMyLocation'
import { usePlaceCards } from '@/features/map/hooks/usePlaceCards'
import { toPinSpots } from '@/features/map/lib/pins'
import type { LatLng } from '@/features/map/constants'
import { NO_FILTER } from '@/features/map/store'
import { useDelayedFlag } from '@/shared/lib/useDelayedFlag'
import { EmptyState, ErrorState, Spinner } from '@/shared/ui'

/**
 * 검색 전용 지도 (1-12-2, 1-12-3). 검색 결과에 든 장소만 핀으로 보여줘요.
 * 지도 홈의 필터는 적용하지 않아요.
 */
export default function MapSearchResultPage() {
  const query = useSearchParams()[0].get('q')?.trim()
  if (!query) return <Navigate to="/map/search" replace />
  return <SearchResultMap key={query} query={query} />
}

function SearchResultMap({ query }: { query: string }) {
  const navigate = useNavigate()
  const search = useSearchPlaces(query)
  const { entries, data, isError } = search
  const showLoading = useDelayedFlag(!entries && !isError)

  const cards = usePlaceCards(NO_FILTER)
  const [focus, setFocus] = useState<MapFocus>()
  const my = useMyLocation((pos) => setFocus({ ...pos }))

  const spots = useMemo(() => toPinSpots(entries ?? [], NO_FILTER), [entries])
  // 처음 받은 결과에만 지도를 맞춰요. 위시에 담거나 다시 불러와도 보던 자리를 그대로 둬요
  const [fit, setFit] = useState<LatLng[]>()
  if (data && !fit) setFit([...data.saved.map((e) => e.place), ...data.others])

  const noPins = isError || entries?.length === 0 // 지도 대신 안내만 보여줘요
  const bar = (
    <SearchBar
      className={noPins ? 'bg-gray-100' : 'bg-bg shadow-float'}
      onBack={() => {
        // 검색 화면에서 왔으면 그 화면으로, 주소로 바로 왔으면 검색어를 채운 검색 화면으로
        if (window.history.state?.idx > 0) navigate(-1)
        else navigate(`/map/search?q=${encodeURIComponent(query)}`, { replace: true })
      }}
    >
      <button
        type="button"
        aria-label={`${query}, 검색어 고치기`}
        onClick={() => navigate(`/map/search?q=${encodeURIComponent(query)}`)}
        className="text-body-1 h-full min-w-0 flex-1 truncate text-left"
      >
        {query}
      </button>
      <button
        type="button"
        aria-label="검색 끝내기"
        onClick={() => navigate('/map')}
        className="flex size-11 shrink-0 items-center justify-center text-gray-300"
      >
        <ClearIcon className="size-4.5" />
      </button>
    </SearchBar>
  )

  if (noPins) {
    return (
      <div className="flex h-full flex-col px-6 pt-4">
        {bar}
        {/* 위쪽 막대 높이만큼 아래를 비워서 화면 한가운데에 와요 */}
        <div className="flex flex-1 flex-col justify-center pb-15">
          {isError ? (
            <ErrorState onRetry={() => search.refetch()} retrying={search.isFetching} />
          ) : (
            <EmptyState
              icon={<NoResultArt className="size-24" />}
              title="검색 결과가 없어요"
              description="다른 이름이나 동네로 검색해 보세요"
            />
          )}
        </div>
      </div>
    )
  }

  const myLocationButton = <MyLocationButton loading={my.locating} onClick={my.goToMyPosition} />
  return (
    // 카드를 조금 띄워서 그 아래에 구글 로고가 보이게 해요
    <div className="relative h-full w-full overflow-hidden [--bottom-tab-space:1rem]">
      <MapView focus={focus} fit={fit} onMapClick={cards.close}>
        <MapPins
          spots={spots}
          selected={cards.selectedPin}
          showNames
          onSelect={(spot) => {
            cards.open({
              entries: spot.placeIds.flatMap(
                (id) => entries?.filter((e) => e.place.placeId === id) ?? [],
              ),
            })
            setFocus({ lat: spot.lat, lng: spot.lng, offsetY: 90 })
          }}
        />
        {my.position && <MyLocationMarker position={my.position} />}
      </MapView>

      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex flex-col items-center gap-4 px-6 pt-4 *:pointer-events-auto">
        {bar}
        {showLoading && (
          <p
            role="status"
            className="bg-bg shadow-float text-body-3 flex h-8 items-center gap-1.5 rounded-full px-3"
          >
            <Spinner className="size-4" /> 검색 중
          </p>
        )}
      </div>

      {cards.cards.length === 0 && (
        <div className="absolute right-8 bottom-8">{myLocationButton}</div>
      )}
      <PlaceCardLayer state={cards} above={myLocationButton} />
      {my.offSheetOpen && <LocationOffSheet onClose={my.closeOffSheet} />}
    </div>
  )
}
