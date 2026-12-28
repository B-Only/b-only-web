import {
  useMutation,
  useQueryClient,
  type InfiniteData,
  type QueryClient,
} from '@tanstack/react-query'
import { api } from '@/shared/api/client'
import { queryKeys } from '@/shared/api/queryKeys'
import { failMessage } from '@/shared/lib/text'
import { toast } from '@/shared/ui'
import { isNotMember } from '../lib/errors'
import { useFailedMessageStore } from '../store'
import type { MessagePage, OutgoingContent, RoomMessage } from '../types'

// TODO(API): 실시간 연결(STOMP)이 정해지면 보내는 방법을 확인해요. 응답은 저장된 메시지로 가정했어요.
//   10초가 넘어 실패로 처리했는데 서버에는 저장된 경우, 다시 보내면 두 번 갈 수 있어요. 막을 방법도 백엔드와 정해요
const postText = (groupId: string, text: string) =>
  api.post<RoomMessage>(`/groups/${groupId}/messages`, { type: 'TEXT', payload: { text } })

// TODO(API): 사진을 서버로 보낼지 저장소에 바로 올릴지, HEIC 를 누가 JPG 로 바꿀지 정해지면 여기만 바꿔요.
//   공통 api 는 10초가 넘으면 실패해서, 큰 사진 여러 장은 시간을 늘려야 해요 (shared/api/client)
const postPhotos = (groupId: string, files: File[]) => {
  const form = new FormData()
  files.forEach((file) => form.append('images', file))
  return api.post<RoomMessage>(`/groups/${groupId}/messages/images`, form)
}

/** 보낸 메시지를 받아 둔 목록 맨 끝에 붙여요. 전체를 다시 받지 않아도 바로 보여요 */
function appendMessage(client: QueryClient, groupId: string, message: RoomMessage) {
  const queryKey = queryKeys.messages(groupId)
  // 목록을 받는 중이면 새 메시지가 빠진 응답으로 덮일 수 있어서 다시 받아요
  if (client.isFetching({ queryKey }) > 0) {
    void client.invalidateQueries({ queryKey })
    return
  }
  client.setQueryData<InfiniteData<MessagePage>>(queryKey, (data) => {
    if (!data) return data
    const [latest, ...older] = data.pages // pages[0] 이 가장 최근 묶음
    return {
      ...data,
      pages: [{ ...latest, messages: [...latest.messages, message] }, ...older],
    }
  })
}

interface SendVariables {
  content: OutgoingContent
  failedId?: string // 있으면 [다시 보내기]
}

/** 메시지 보내기 · 다시 보내기. 실패하면 지우지 않고 실패한 말풍선으로 남겨요 (P-채팅-06) */
export function useSendMessage(groupId: string) {
  const client = useQueryClient()
  const failed = useFailedMessageStore.getState()

  return useMutation({
    // 기본값은 인터넷이 끊기면 보내지 않고 멈춰 있어요. 바로 실패를 알려야 해서 항상 보내요
    networkMode: 'always',
    mutationFn: ({ content }: SendVariables) =>
      content.type === 'TEXT'
        ? postText(groupId, content.text)
        : postPhotos(groupId, content.files),
    onMutate: ({ failedId }) => {
      if (failedId) failed.setRetrying(failedId, true)
    },
    onSuccess: (message, { failedId }) => {
      if (failedId) failed.remove(failedId)
      appendMessage(client, groupId, message)
    },
    onError: (error, { content, failedId }) => {
      if (failedId) failed.setRetrying(failedId, false)
      else failed.add(groupId, content)

      if (isNotMember(error)) {
        // 그 사이 내가 빠진 방이면 다시 확인해서 목록으로 보내요 (ChatRoomPage)
        void client.invalidateQueries({ queryKey: queryKeys.group(groupId) })
        return
      }
      toast(failMessage(content.type === 'TEXT' ? '메시지를 보내지' : '사진을 보내지', error))
    },
  })
}
