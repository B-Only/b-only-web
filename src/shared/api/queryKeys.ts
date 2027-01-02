/**
 * TanStack Query 키는 여기에서만 만들어요. 문자열로 직접 쓰지 마세요.
 * 다른 파트의 데이터를 새로고침할 때도 이걸 써요.
 *   예) 약속 확정 후 → queryClient.invalidateQueries({ queryKey: queryKeys.places(groupId) })
 */
export const queryKeys = {
  me: () => ['me'] as const,
  groups: () => ['groups'] as const,
  group: (groupId: string) => ['group', groupId] as const,

  // A · 지도
  places: (groupId: string | 'all') => ['places', groupId] as const,
  place: (placeId: string) => ['place', placeId] as const,
  notifications: () => ['notifications'] as const,

  // B · 약속 + 채팅
  appointment: (appointmentId: string) => ['appointment', appointmentId] as const,
  chatRooms: () => ['chatRooms'] as const,
  messages: (groupId: string) => ['messages', groupId] as const,

  // C · 가입
  terms: () => ['terms'] as const,

  // C · 모임 초대
  invitation: (code: string) => ['invitation', code] as const,

  // C · 모먼트
  moments: (groupId: string | 'all') => ['moments', groupId] as const,
  moment: (momentId: string) => ['moment', momentId] as const,
}
