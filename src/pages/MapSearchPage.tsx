import { useEffect, useState, type ReactNode } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router'
import { useSavedPlaces, useSearchPlaces } from '@/features/map/api/places'
import { ClearIcon, CloseIcon, PinIcon, SearchIcon } from '@/features/map/components/icons'
import { SearchBar } from '@/features/map/components/SearchBar'
import { cardsOf, visibleCards } from '@/features/map/lib/cards'
import { KIND_LABEL } from '@/features/map/lib/messages'
import { recentKey, useRecentSearchStore, type RecentSearch } from '@/features/map/recentSearch'
import { NO_FILTER, useMapFilterStore } from '@/features/map/store'
import type { PlaceEntry } from '@/features/map/types'
import { formatShortAddress } from '@/shared/lib/text'
import { useDebounced } from '@/shared/lib/useDebounced'
import { useDelayedFlag } from '@/shared/lib/useDelayedFlag'
import type { Place } from '@/shared/types'
import { ErrorState, Skeleton, toast } from '@/shared/ui'
import type { MapPageState } from './MapPage'

const SEARCH_DELAY = 300 // 글자를 치고 0.3초 멈추면 검색 (P-목록-02)

/** 화면마다 치던 글자. 검색 지도에서 뒤로 오면 그대로 보여줘요 */
const typedText = new Map<string, string>()

/** 장소 검색 : 최근 검색(1-12)과 입력 중 목록(1-12-1) */
export default function MapSearchPage() {
  const navigate = useNavigate()
  const { key } = useLocation()
  const [params] = useSearchParams()
  const [text, setText] = useState(() => typedText.get(key) ?? params.get('q') ?? '')
  const addRecent = useRecentSearchStore((s) => s.add)
  const saved = useSavedPlaces()

  const word = text.trim()
  const query = useDebounced(word, SEARCH_DELAY)

  useEffect(() => void typedText.set(key, text), [key, text])

  /** 검색어 → 검색 전용 지도 */
  const searchWord = (next: string) => {
    if (!next) return
    addRecent({ type: 'word', word: next })
    navigate(`/map/search/result?q=${encodeURIComponent(next)}`)
  }

  /** 장소 하나 → 지도 홈에서 그 장소 카드. 필터에 가려지는 곳이면 필터를 풀어요 (P-지도-06) */
  const openPlace = (entry: PlaceEntry) => {
    addRecent({ type: 'place', place: entry.place })
    if (!visibleCards(entry, useMapFilterStore.getState()).length) {
      useMapFilterStore.setState(NO_FILTER)
      toast('필터를 풀고 선택한 장소를 보여드려요')
    }
    navigate('/map', { state: { openPlace: entry } satisfies MapPageState })
  }

  /** 최근 검색에는 장소 정보만 있어서 저장 기록을 찾아 붙여요 */
  const openRecentPlace = (place: Place) =>
    openPlace(saved.data?.find((e) => e.place.placeId === place.placeId) ?? { place, records: [] })

  return (
    <div className="flex h-full flex-col px-4 pt-4">
      <SearchBar className="bg-gray-100" onBack={() => navigate('/map')}>
        <form
          role="search"
          className="flex h-full min-w-0 flex-1 items-center"
          onSubmit={(e) => {
            e.preventDefault()
            searchWord(word)
          }}
        >
          <input
            autoFocus
            type="text"
            enterKeyHint="search"
            autoComplete="off"
            aria-label="장소, 동네 검색"
            placeholder="장소, 동네 검색"
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="text-body-1 h-full min-w-0 flex-1 bg-transparent outline-none placeholder:text-gray-500"
          />
          {text && (
            <button
              type="button"
              aria-label="입력 지우기"
              // 누르는 동안 입력칸이 풀리지 않게 해서 키보드를 그대로 둬요
              onPointerDown={(e) => e.preventDefault()}
              onClick={() => setText('')}
              className="flex size-11 shrink-0 items-center justify-center text-gray-400"
            >
              <ClearIcon className="size-5" />
            </button>
          )}
        </form>
      </SearchBar>

      <div className="-mx-4 min-h-0 flex-1 overflow-y-auto px-4 pb-6">
        {!word ? (
          <RecentList
            onSelect={(item) =>
              item.type === 'word' ? searchWord(item.word) : openRecentPlace(item.place)
            }
          />
        ) : (
          query && <ResultList query={query} onSelect={openPlace} />
        )}
      </div>
    </div>
  )
}

function RecentList({ onSelect }: { onSelect: (item: RecentSearch) => void }) {
  const { items, remove, clear } = useRecentSearchStore()

  if (!items.length) {
    return <p className="text-body-2 py-16 text-center text-gray-500">최근 검색 기록이 없어요</p>
  }
  return (
    <>
      <div className="flex h-11 items-center justify-between">
        <h2 className="text-body-3 font-semibold">최근 검색</h2>
        <button type="button" onClick={clear} className="text-caption h-full pl-4 text-gray-500">
          전체 삭제
        </button>
      </div>
      <ul className="divide-line divide-y">
        {items.map((item) => {
          const name = item.type === 'word' ? item.word : item.place.name
          return (
            <li key={recentKey(item)} className="flex items-center">
              <button
                type="button"
                onClick={() => onSelect(item)}
                className="flex min-w-0 flex-1 items-center gap-3 py-2.5 text-left"
              >
                <RowIcon>
                  {item.type === 'word' ? (
                    <SearchIcon className="size-4" />
                  ) : (
                    <PinIcon kind="none" category="ETC" className="size-4" />
                  )}
                </RowIcon>
                <span className="text-body-2 truncate">{name}</span>
              </button>
              <button
                type="button"
                aria-label={`${name} 기록 지우기`}
                onClick={() => remove(item)}
                className="-mr-3 flex size-11 shrink-0 items-center justify-center text-gray-400"
              >
                <CloseIcon className="size-4" />
              </button>
            </li>
          )
        })}
      </ul>
    </>
  )
}

/** 입력 중 목록. 맞는 장소가 없으면 안내 없이 비워 둬요 (1-12-1) */
function ResultList({ query, onSelect }: { query: string; onSelect: (entry: PlaceEntry) => void }) {
  const { entries, isError, isFetching, refetch } = useSearchPlaces(query)
  const showSkeleton = useDelayedFlag(!entries && !isError)

  if (isError) return <ErrorState onRetry={() => refetch()} retrying={isFetching} />
  if (!entries) return showSkeleton ? <ResultSkeleton /> : null
  return (
    <ul className="divide-line divide-y pt-1">
      {entries.map((entry) => {
        const [card] = cardsOf(entry)
        return (
          <li key={entry.place.placeId}>
            <button
              type="button"
              onClick={() => onSelect(entry)}
              className="flex w-full items-center gap-3 py-2.5 text-left"
            >
              <RowIcon>
                <PinIcon kind={card.type} category="ETC" className="size-4" />
              </RowIcon>
              <span className="min-w-0 flex-1">
                <span className="text-body-2 block truncate font-semibold">{entry.place.name}</span>
                <span className="text-caption block truncate text-gray-500">
                  {resultDetail(entry)}
                </span>
              </span>
            </button>
          </li>
        )
      })}
    </ul>
  )
}

/** 저장한 곳 : UMC 11th plan · 위시 / 저장 안 한 곳 : 카페 · 성동구 아차산로9길 8 */
function resultDetail(entry: PlaceEntry) {
  const { place } = entry
  const [card] = cardsOf(entry)
  if (card.type === 'none') return `${place.categoryName} · ${formatShortAddress(place.address)}`
  const names = new Set(card.rows.map((row) => row.group.name))
  const who = names.size > 1 ? `${names.size}개 모임` : card.rows[0].group.name
  return [who, KIND_LABEL[card.type], place.isClosed && '폐업'].filter(Boolean).join(' · ')
}

const RowIcon = ({ children }: { children: ReactNode }) => (
  <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-gray-100 text-gray-500">
    {children}
  </span>
)

function ResultSkeleton() {
  return [0, 1, 2, 3, 4].map((i) => (
    <div key={i} className="flex items-center gap-3 py-3">
      <Skeleton className="size-8 rounded-full" />
      <div className="flex-1 space-y-2">
        <Skeleton className="h-3.5 w-1/2" />
        <Skeleton className="h-3 w-2/3" />
      </div>
    </div>
  ))
}
