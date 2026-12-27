/**
 * TanStack Query 키는 여기에서만 만들어요. 문자열로 직접 쓰지 마세요.
 * 다른 파트의 데이터를 새로고침할 때도 이걸 써요.
 *   예) 약속 확정 후 → queryClient.invalidateQueries({ queryKey: queryKeys.savedPlaces() })
 */
export const queryKeys = {
  me: () => ['me'] as const,
  groups: () => ['groups'] as const,
  group: (groupId: string) => ['group', groupId] as const,

  // A · 지도
  savedPlaces: () => ['savedPlaces'] as const, // 내 모든 모임이 저장한 장소. 모임 필터는 화면에서 걸러요
  nearbyPlaces: (bounds: object) => ['nearbyPlaces', bounds] as const, // 화면 안 일반 장소
  place: (placeId: number) => ['place', placeId] as const,
  searchPlaces: (query: string) => ['searchPlaces', query] as const,
  placeGroups: (placeId: number) => ['placeGroups', placeId] as const, // 위시에 담을 모임 고르기
  notifications: () => ['notifications'] as const,

  // B · 약속 + 채팅
  appointment: (appointmentId: string) => ['appointment', appointmentId] as const,
  chatRooms: () => ['chatRooms'] as const,
  messages: (groupId: string) => ['messages', groupId] as const,

  // C · 모먼트
  moments: (groupId: string | 'all') => ['moments', groupId] as const,
  moment: (momentId: string) => ['moment', momentId] as const,
}
