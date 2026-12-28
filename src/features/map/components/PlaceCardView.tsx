import type { ReactNode } from 'react'
import { cn } from '@/shared/lib/cn'
import { formatConfirmedDay, formatVisited } from '@/shared/lib/date'
import {
  formatCollecting,
  formatLikes,
  formatResponded,
  formatShortAddress,
  withNim,
} from '@/shared/lib/text'
import { Button, CloseIcon } from '@/shared/ui'
import { KIND_LABEL } from '../lib/messages'
import type { PlanRecord, MomentRecord, PlaceCard, WishRecord } from '../types'
import { CategoryIcon, ChevronRightIcon, LikeIcon, ShareIcon, WishIcon } from './icons'

/** 카드에서 할 수 있는 일. 화면 이동과 시트는 MapPage 가 맡아요 */
export interface PlaceCardActions {
  onClose: () => void
  onWish: (card: PlaceCard) => void
  onShare: (card: PlaceCard) => void
  onLike: (wish: WishRecord) => void
  onMakePlan: (card: PlaceCard) => void
  onOpenRecord: (record: PlanRecord | MomentRecord) => void
  /** 줄이 3개 이상일 때 전체 목록 시트 */
  onShowAll: () => void
}

const PREVIEW_ROWS = 2 // 여러 모임이면 줄은 2개까지

/** 장소 카드 1장 (지도-04) */
export function PlaceCardView({
  card,
  isSaved,
  pager,
  actions,
}: {
  card: PlaceCard
  /** 우리 모임 중 한 곳이라도 위시에 담았는지 → 위시 버튼이 채워져요 */
  isSaved: boolean
  /** 카드가 여러 장일 때 점 표시 */
  pager?: ReactNode
  actions: PlaceCardActions
}) {
  const { place, type, rows } = card
  const single = rows.length === 1 ? rows[0] : null
  const thumbnail =
    type === 'moment' ? card.rows.find((row) => row.thumbnailUrl)?.thumbnailUrl : null

  return (
    <article
      aria-label={place.name}
      style={{
        background: `linear-gradient(#fff, #fff) padding-box, var(--card-${place.status === 'CLOSED' ? 'closed' : type}) border-box`,
      }}
      className="shadow-card rounded-sheet border-4 border-transparent px-[15px] pb-[15px]"
    >
      <div className="relative -mr-1 flex h-[50px] items-center justify-end">
        {/* 옆으로 넘기는 카드는 손잡이 대신 점을 보여줘요 */}
        {pager ? (
          <div className="absolute inset-x-0 flex justify-center">{pager}</div>
        ) : (
          <span
            aria-hidden
            className="absolute top-[11px] left-1/2 h-1 w-10 -translate-x-1/2 rounded-full bg-gray-300"
          />
        )}
        {/* 저장 안 한 곳은 아래에 [위시에 저장]이 있어서 여기에는 ✕ 만 둬요 (1-12-3) */}
        {type !== 'basic' && (
          <RoundButton
            label="위시에 저장"
            // 폐업한 곳은 새로 담을 수 없어요. 위시 카드에서는 담은 모임을 뺄 수 있어서 열어 둬요
            disabled={place.status === 'CLOSED' && type !== 'wish'}
            onClick={() => actions.onWish(card)}
          >
            <WishIcon
              filled={isSaved}
              className={cn(
                'size-4',
                place.status === 'CLOSED' ? 'text-gray-500' : 'text-pin-wish',
              )}
            />
          </RoundButton>
        )}
        <RoundButton label="닫기" onClick={actions.onClose}>
          <CloseIcon className="size-4 text-gray-500" />
        </RoundButton>
      </div>

      <div className="flex gap-3">
        <span className="rounded-card flex size-18 shrink-0 items-center justify-center overflow-hidden bg-gray-200 text-gray-500">
          {thumbnail ? (
            <img src={thumbnail} alt="" className="size-full object-cover" />
          ) : (
            <CategoryIcon category={place.category} className="size-8" />
          )}
        </span>
        <div className="min-w-0 flex-1 self-center">
          <p className="text-caption truncate text-gray-500">
            <CardMeta card={card} />
          </p>
          <h2 className="text-title-3 truncate">{place.name}</h2>
          <p className="text-caption truncate text-gray-700">{formatShortAddress(place.address)}</p>
          {(single || type === 'basic') && (
            <p className="text-caption mt-1 line-clamp-2 break-keep text-gray-700">
              {single ? recordText(single) : '아직 담은 모임이 없는 곳'}
            </p>
          )}
        </div>
      </div>

      {rows.length > 1 && <CardRows card={card} actions={actions} />}
      {place.status === 'CLOSED' && (
        <p className="text-caption mt-3 rounded-lg bg-gray-50 px-3 py-2 text-gray-700">
          폐업한 장소예요. 담아둔 기록은 그대로 남아요.
        </p>
      )}
      <CardButtons card={card} actions={actions} />
    </article>
  )
}

/** 첫 줄 : 컴공24 | 위시 · 음식점 / 약속 | 3개 모임 / 위시 · 4개 모임 / 카페 */
function CardMeta({ card }: { card: PlaceCard }) {
  if (card.type === 'basic')
    return <b className="font-medium text-gray-900">{card.place.categoryName}</b>
  const label = KIND_LABEL[card.type]
  if (card.rows.length === 1) {
    return (
      <>
        <b className="text-body-3 font-medium text-gray-900">{card.rows[0].group.name}</b>
        <MetaDivider />
        {label} · {card.place.categoryName}
      </>
    )
  }
  if (card.type === 'plan') {
    return (
      <>
        <b className="font-medium text-gray-900">{label}</b>
        <MetaDivider />
        {card.rows.length}개 모임
      </>
    )
  }
  // 모먼트는 한 모임이 여러 번 다녀올 수 있어서 모임 수가 아니라 개수예요
  return `${label} · ${card.rows.length}개${card.type === 'moment' ? '' : ' 모임'}`
}

const MetaDivider = () => <span className="mx-1.5 text-gray-300">|</span>

const planText = (r: PlanRecord) =>
  r.status === 'CONFIRMED' && r.date ? formatConfirmedDay(r.date) : '날짜 정하는 중'

const momentText = (r: MomentRecord) =>
  r.isOpened ? formatVisited(r.visitedAt) : formatCollecting(r.uploadedCount, r.memberCount)

/** 모임이 하나일 때 넷째 줄 */
function recordText(record: WishRecord | PlanRecord | MomentRecord) {
  if (record.type === 'WISH') {
    return `${formatLikes(record.likeCount, record.group.memberCount)} · ${withNim(record.savedBy.name)}이 담음`
  }
  if (record.type === 'MOMENT') return momentText(record)
  return record.status === 'NEGOTIATING'
    ? `${planText(record)} · ${formatResponded(record.respondedCount, record.memberCount)}`
    : planText(record)
}

/** 모임이 여럿일 때 모임별 줄 (1-10-1 ~ 3) */
function CardRows({ card, actions }: { card: PlaceCard; actions: PlaceCardActions }) {
  return (
    <div className="rounded-card mt-3 bg-gray-50 px-3.5 py-1">
      {card.type === 'wish' ? (
        <>
          <WishRows rows={card.rows.slice(0, PREVIEW_ROWS)} onLike={actions.onLike} />
          {card.rows.length > PREVIEW_ROWS && (
            <button
              type="button"
              onClick={actions.onShowAll}
              className="text-caption h-8 w-full text-gray-500"
            >
              더보기
            </button>
          )}
        </>
      ) : (
        <RecordLinks
          rows={card.rows.slice(0, PREVIEW_ROWS) as (PlanRecord | MomentRecord)[]}
          onOpen={actions.onOpenRecord}
        />
      )}
    </div>
  )
}

/** 모임별 좋아요 수와 좋아요 버튼. 카드 안과 전체 보기 시트가 같이 써요 (1-7-5, 1-7-5-1) */
export function WishRows({
  rows,
  rowClassName,
  onLike,
}: {
  rows: WishRecord[]
  rowClassName?: string
  onLike: (wish: WishRecord) => void
}) {
  return rows.map((wish) => (
    <div key={wish.wishId} className={cn('flex items-center gap-2', rowClassName)}>
      <RowText
        name={wish.group.name}
        detail={formatLikes(wish.likeCount, wish.group.memberCount)}
      />
      <LikeButton wish={wish} onLike={onLike} small />
    </div>
  ))
}

/** 누르면 약속 · 모먼트 상세로 가는 줄. 카드 안과 전체 보기 시트가 같이 써요 */
export function RecordLinks({
  rows,
  rowClassName = 'h-9',
  onOpen,
}: {
  rows: (PlanRecord | MomentRecord)[]
  rowClassName?: string
  onOpen: (record: PlanRecord | MomentRecord) => void
}) {
  return rows.map((row) => (
    <button
      key={row.type === 'MOMENT' ? row.momentId : row.planId}
      type="button"
      onClick={() => onOpen(row)}
      className={cn('flex w-full items-center gap-1 text-left', rowClassName)}
    >
      <RowText
        name={row.group.name}
        detail={row.type === 'MOMENT' ? momentText(row) : planText(row)}
      />
      <ChevronRightIcon className="size-4 shrink-0 text-gray-400" />
    </button>
  ))
}

const RowText = ({ name, detail }: { name: string; detail: string }) => (
  <>
    <span className="text-body-2 min-w-0 flex-1 truncate font-bold">{name}</span>
    <span className="text-caption shrink-0 text-gray-500">{detail}</span>
  </>
)

function CardButtons({ card, actions }: { card: PlaceCard; actions: PlaceCardActions }) {
  const main = (label: ReactNode, onClick: () => void, disabled = false) => (
    <Button variant="cta" size="md" pill className="flex-1" disabled={disabled} onClick={onClick}>
      {label}
    </Button>
  )
  const share = () => actions.onShare(card)
  const gap = card.rows.length > 1 || card.place.status === 'CLOSED' ? 'mt-3' : 'mt-5.5'

  // 약속 · 모먼트가 딱 2개면 두 줄이 다 보여서 [더보기] 없이 공유 버튼 하나만 (1-10-1a, 1-10-3a)
  if ((card.type === 'plan' || card.type === 'moment') && card.rows.length === 2) {
    return <div className={cn('flex', gap)}>{main('채팅방에 공유', share)}</div>
  }

  return (
    <div className={cn('flex items-center gap-2', gap)}>
      <button
        type="button"
        aria-label="채팅방에 공유"
        onClick={share}
        className="border-line flex size-10 shrink-0 items-center justify-center rounded-full border-[1.5px] text-gray-500"
      >
        <ShareIcon className="size-4" />
      </button>
      {card.type === 'wish' && card.rows.length === 1 && (
        <LikeButton wish={card.rows[0]} onLike={actions.onLike} />
      )}
      {card.type === 'wish' &&
        // 폐업한 곳은 새 약속을 잡을 수 없어요 (P-지도-08)
        main('약속 잡기', () => actions.onMakePlan(card), card.place.status === 'CLOSED')}
      {(card.type === 'plan' || card.type === 'moment') &&
        (card.rows.length > 1
          ? main(`${KIND_LABEL[card.type]} 더보기`, actions.onShowAll)
          : main(`${KIND_LABEL[card.type]} 보기`, () => actions.onOpenRecord(card.rows[0])))}
      {card.type === 'basic' &&
        main(
          <>
            <WishIcon className="size-4" /> 위시에 저장
          </>,
          () => actions.onWish(card),
          card.place.status === 'CLOSED', // 폐업한 곳은 새로 담을 수 없어요
        )}
    </div>
  )
}

function LikeButton({
  wish,
  onLike,
  small,
}: {
  wish: WishRecord
  onLike: (wish: WishRecord) => void
  small?: boolean
}) {
  return (
    <button
      type="button"
      aria-label={`${wish.group.name} 좋아요`}
      aria-pressed={wish.isLikedByMe}
      onClick={() => onLike(wish)}
      className={cn(
        'flex shrink-0 items-center justify-center',
        small ? '-mr-2 h-10.5 w-11' : 'size-10',
      )}
    >
      <span
        className={cn(
          'bg-bg border-line flex items-center justify-center rounded-full border-[1.5px]',
          small ? 'size-7' : 'size-10',
          wish.isLikedByMe ? 'text-primary' : 'text-gray-500',
        )}
      >
        <LikeIcon filled={wish.isLikedByMe} className="size-4" />
      </span>
    </button>
  )
}

const RoundButton = ({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string
  disabled?: boolean
  onClick: () => void
  children: ReactNode
}) => (
  <button
    type="button"
    aria-label={label}
    disabled={disabled}
    onClick={onClick}
    className="z-10 flex h-10 w-8 items-center justify-center disabled:opacity-40"
  >
    <span className="flex size-7 items-center justify-center rounded-full bg-gray-100">
      {children}
    </span>
  </button>
)
