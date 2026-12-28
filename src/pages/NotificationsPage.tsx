import { useCallback, type ReactNode } from 'react'
import { useNavigate } from 'react-router'
import {
  useNotifications,
  useReadAllNotifications,
  useReadNotification,
} from '@/features/map/api/notifications'
import { GroupAvatar } from '@/features/map/components/GroupAvatar'
import { NoNotificationArt } from '@/features/map/components/icons'
import { groupNotifications } from '@/features/map/lib/notifications'
import type { AppNotification } from '@/features/map/types'
import { cn } from '@/shared/lib/cn'
import { formatNotificationTime } from '@/shared/lib/date'
import { useDelayedFlag } from '@/shared/lib/useDelayedFlag'
import { EmptyState, ErrorState, Header, Skeleton, Spinner } from '@/shared/ui'

/** 알림 목록 (지도-07, 1-11). 모임 필터와 상관없이 전부 보여줘요 */
export default function NotificationsPage() {
  const navigate = useNavigate()
  const list = useNotifications()
  const read = useReadNotification()
  const readAll = useReadAllNotifications()
  const { data, isError, isFetching, refetch } = list
  const showSkeleton = useDelayedFlag(!data && !isError)

  const items = data?.pages.flatMap((page) => page.items) ?? []
  const onlyMessage = data ? !items.length : isError

  const open = ({ notificationId, isRead, target }: AppNotification) => {
    if (!isRead) read.mutate(notificationId)
    if (target?.kind === 'MOMENT') navigate(`/moments/${target.momentId}`)
    if (target?.kind === 'CHAT')
      navigate(`/chats/${target.groupId}`, { state: { pickDates: target.pickDates ?? false } })
  }

  const content = () => {
    if (!data) {
      if (isError) return <ErrorState onRetry={() => refetch()} retrying={isFetching} />
      return showSkeleton ? <NotificationSkeleton /> : null
    }
    if (!items.length) {
      return (
        <EmptyState
          icon={<NoNotificationArt className="size-24" />}
          title="아직 알림이 없어요"
          description="모임 소식이 생기면 여기에서 알려드릴게요"
        />
      )
    }
    return (
      <>
        {groupNotifications(items).map((section) => (
          <section key={section.title} className="pt-4">
            <h2 className="text-body-2 px-2 pb-1 font-bold">{section.title}</h2>
            <ul className="space-y-1">
              {section.items.map((item) => (
                <NotificationRow key={item.notificationId} item={item} onClick={() => open(item)} />
              ))}
            </ul>
          </section>
        ))}
        <LoadMore list={list} />
      </>
    )
  }

  return (
    <>
      <Header
        title="알림"
        back
        align="left"
        right={
          data && (
            <button
              type="button"
              disabled={!data.pages[0].hasUnread}
              onClick={() => readAll.mutate()}
              className={cn(
                'text-caption h-11 shrink-0 px-3 whitespace-nowrap text-gray-700',
                items.length > 0 && 'disabled:text-gray-400',
              )}
            >
              모두 읽음
            </button>
          )
        }
      />
      {/* 안내만 있을 때는 헤더 높이만큼 아래를 비워서 화면 한가운데에 와요 */}
      <div className={onlyMessage ? 'flex flex-1 flex-col justify-center pb-14' : 'px-5 pb-8'}>
        {content()}
      </div>
    </>
  )
}

function NotificationRow({ item, onClick }: { item: AppNotification; onClick: () => void }) {
  return (
    <li>
      <button
        type="button"
        onClick={onClick}
        className={cn(
          'rounded-input flex w-full items-center gap-3 px-2 py-1.5 text-left',
          !item.isRead && 'bg-blue-light',
        )}
      >
        <GroupAvatar name={item.group.name} imageUrl={item.group.imageUrl} label="short" />
        <span className="min-w-0 flex-1">
          <Line className="text-body-2 font-medium">{item.title}</Line>
          <Line className="text-caption text-gray-700">{item.subtitle}</Line>
          <Line className="text-caption text-gray-500">
            {formatNotificationTime(item.createdAt)}
          </Line>
        </span>
        {!item.isRead && (
          <span className="bg-danger size-1.5 shrink-0 rounded-full">
            <span className="sr-only">안 읽음</span>
          </span>
        )}
      </button>
    </li>
  )
}

const Line = ({ className, children }: { className: string; children: ReactNode }) => (
  <span className={cn('block truncate', className)}>{children}</span>
)

/** 목록 끝이 화면에 들어오면 다음 알림을 불러와요 */
function LoadMore({ list }: { list: ReturnType<typeof useNotifications> }) {
  const { hasNextPage, isFetching, isFetchingNextPage, isFetchNextPageError, fetchNextPage } = list
  const canLoad = hasNextPage && !isFetching && !isFetchNextPageError
  const watch = useCallback(
    (element: HTMLDivElement) => {
      if (!canLoad) return
      const observer = new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting) fetchNextPage()
      })
      observer.observe(element)
      return () => observer.disconnect()
    },
    [canLoad, fetchNextPage],
  )

  if (!hasNextPage) return null
  if (isFetchNextPageError) {
    return <ErrorState onRetry={() => fetchNextPage()} retrying={isFetchingNextPage} />
  }
  return (
    <div ref={watch} className="flex h-14 items-center justify-center">
      {isFetchingNextPage && <Spinner />}
    </div>
  )
}

function NotificationSkeleton() {
  return (
    <div className="pt-4">
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <div key={i} className="flex items-center gap-3 px-2 py-3">
          <Skeleton className="size-10 rounded-full" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-3.5 w-3/4" />
            <Skeleton className="h-3 w-1/2" />
          </div>
        </div>
      ))}
    </div>
  )
}
