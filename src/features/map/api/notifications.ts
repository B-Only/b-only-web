import {
  useInfiniteQuery,
  useMutation,
  useQueryClient,
  type InfiniteData,
  type QueryClient,
} from '@tanstack/react-query'
import { api } from '@/shared/api/client'
import { queryKeys } from '@/shared/api/queryKeys'
import { failMessage } from '@/shared/lib/text'
import { toast } from '@/shared/ui'
import type { NotificationPage } from '../types'

type Pages = InfiniteData<NotificationPage, string | null>

/** 알림 목록 (지도-07). 최신순으로 20개씩 이어서 불러와요. 열 때마다 새로 확인해요 */
export const useNotifications = () =>
  useInfiniteQuery({
    queryKey: queryKeys.notifications(),
    queryFn: ({ pageParam }) =>
      api.get<NotificationPage>('/notifications', { cursor: pageParam ?? undefined, size: 20 }),
    initialPageParam: null as string | null,
    getNextPageParam: (last) => last.nextCursor,
    staleTime: 0,
  })

/** 안 읽은 알림이 있는지. 지도 위 종 아이콘의 빨간 점에 써요. 실패하면 점을 안 보여줘요 */
export const useHasUnread = () => useNotifications().data?.pages[0].hasUnread ?? false

/** id 를 빼면 전부 읽음으로 바꿔요 */
function markRead(client: QueryClient, id?: number) {
  client.setQueryData<Pages>(
    queryKeys.notifications(),
    (data) =>
      data && {
        ...data,
        pages: data.pages.map((page) => ({
          ...page,
          hasUnread: id === undefined ? false : page.hasUnread,
          items: page.items.map((item) =>
            id === undefined || item.notificationId === id ? { ...item, isRead: true } : item,
          ),
        })),
      },
  )
}

/** 알림 하나 읽음. 화면을 옮기면서 부르기 때문에 실패해도 조용히 넘어가요 (다음에 열면 다시 안 읽음) */
export function useReadNotification() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => api.patch(`/notifications/${id}/read`),
    onMutate: async (id) => {
      await client.cancelQueries({ queryKey: queryKeys.notifications() })
      markRead(client, id)
    },
    onSettled: () => client.invalidateQueries({ queryKey: queryKeys.notifications() }),
  })
}

/** [모두 읽음]. 바로 반영하고, 실패하면 되돌리고 토스트를 띄워요 */
export function useReadAllNotifications() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: () => api.patch('/notifications/read'),
    onMutate: async () => {
      await client.cancelQueries({ queryKey: queryKeys.notifications() })
      const before = client.getQueryData<Pages>(queryKeys.notifications())
      markRead(client)
      return before
    },
    onError: (error, _, before) => {
      client.setQueryData(queryKeys.notifications(), before)
      toast(failMessage('알림을 모두 읽음으로 바꾸지', error)) // TODO: UX 라이팅 가이드에 없는 문구 → PM 확인
    },
    onSettled: () => client.invalidateQueries({ queryKey: queryKeys.notifications() }),
  })
}
