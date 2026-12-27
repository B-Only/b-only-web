import { useQuery } from '@tanstack/react-query'
import { useState, type ReactNode } from 'react'
import { useOpenSharedPlace } from '@/features/map'
import { api } from '@/shared/api/client'
import { queryKeys } from '@/shared/api/queryKeys'
import {
  formatChatDate,
  formatChatTime,
  formatConfirmedDay,
  formatDay,
  formatNotificationTime,
  formatRange,
  formatVisited,
  dayjs,
} from '@/shared/lib/date'
import { failMessage, formatLikes, formatShortAddress, withNim } from '@/shared/lib/text'
import type { Group, Place } from '@/shared/types'
import {
  BottomSheet,
  Button,
  ConfirmDialog,
  EmptyState,
  ErrorState,
  Header,
  Skeleton,
  toast,
} from '@/shared/ui'

/**
 * 공통 컴포넌트 모아 보기 (/dev/ui). 개발 모드에서만 열려요.
 * 새 공통 컴포넌트를 만들면 여기에도 예시를 추가해 주세요.
 */
export default function DevUiPage() {
  const [sheetOpen, setSheetOpen] = useState(false)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [saving, setSaving] = useState(false)

  // MSW 가짜 API 연동 예시
  const groups = useQuery({
    queryKey: queryKeys.groups(),
    queryFn: () => api.get<Group[]>('/groups'),
  })

  const fakeSave = () => {
    setSaving(true)
    setTimeout(() => {
      setSaving(false)
      toast(failMessage('위시에 저장하지'))
    }, 1200)
  }

  const today = dayjs()
  const openSharedPlace = useOpenSharedPlace()
  const sharePlace = async (placeId: number, cardType: 'WISH' | 'MOMENT' | 'BASIC') => {
    const { place } = await api.get<{ place: Place }>(`/places/${placeId}`)
    openSharedPlace(1, { place, cardType })
  }

  return (
    <>
      <Header title="공통 컴포넌트" back />
      <div className="space-y-8 px-5 py-6">
        <Section title="장소 공유 카드 누르기 (useOpenSharedPlace)">
          <div className="flex flex-wrap gap-2">
            <Button size="md" variant="outline" onClick={() => sharePlace(2, 'WISH')}>
              위시 카드
            </Button>
            <Button size="md" variant="outline" onClick={() => sharePlace(2, 'MOMENT')}>
              모먼트 카드
            </Button>
            <Button size="md" variant="outline" onClick={() => sharePlace(29, 'BASIC')}>
              폐업한 곳
            </Button>
          </div>
        </Section>

        <Section title="Button">
          <div className="flex flex-wrap gap-2">
            <Button size="md">주 버튼</Button>
            <Button size="md" variant="secondary">
              보조
            </Button>
            <Button size="md" variant="outline">
              테두리
            </Button>
            <Button size="md" variant="danger">
              삭제
            </Button>
            <Button size="md" disabled>
              비활성
            </Button>
          </div>
          <Button fullWidth loading={saving} onClick={fakeSave}>
            누르면 스피너 → 실패 토스트
          </Button>
        </Section>

        <Section title="toast()">
          <Button variant="outline" size="md" onClick={() => toast('204호 모임에 보냈어요')}>
            토스트 띄우기
          </Button>
        </Section>

        <Section title="BottomSheet · ConfirmDialog">
          <div className="flex gap-2">
            <Button variant="outline" size="md" onClick={() => setSheetOpen(true)}>
              시트 열기
            </Button>
            <Button variant="outline" size="md" onClick={() => setConfirmOpen(true)}>
              확인 창 열기
            </Button>
          </div>
        </Section>

        <Section title="MSW 가짜 API (GET /groups)">
          {groups.isPending ? (
            <div className="space-y-2">
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
            </div>
          ) : groups.isError ? (
            <ErrorState onRetry={() => groups.refetch()} retrying={groups.isFetching} />
          ) : (
            <ul className="divide-line rounded-card border-line divide-y border">
              {groups.data.map((g) => (
                <li key={g.groupId} className="text-body-2 flex justify-between px-4 py-3">
                  <span>{g.name}</span>
                  <span className="text-gray-500">{g.memberCount}명</span>
                </li>
              ))}
            </ul>
          )}
        </Section>

        <Section title="날짜 · 글자 표기 (shared/lib/date · text)">
          <ul className="text-body-2 space-y-1 text-gray-700">
            <li>formatDay → {formatDay(today.add(3, 'day'))}</li>
            <li>
              formatConfirmedDay → {formatConfirmedDay(today.add(7, 'day'))} /{' '}
              {formatConfirmedDay(today)}
            </li>
            <li>formatRange → {formatRange(today, today.add(13, 'day'))}</li>
            <li>formatVisited → {formatVisited(today.subtract(3, 'day'))}</li>
            <li>formatChatTime → {formatChatTime(today.hour(18).minute(44))}</li>
            <li>formatChatDate → {formatChatDate(today)}</li>
            <li>
              formatNotificationTime → {formatNotificationTime(dayjs().subtract(5, 'minute'))}
            </li>
            <li>
              formatLikes → {formatLikes(3, 4)} / {formatLikes(4, 4)}
            </li>
            <li>
              withNim → {withNim('하린')}이 담음 / {withNim(null)}이
            </li>
            <li>formatShortAddress → {formatShortAddress('서울특별시 성동구 연무장길 41 2층')}</li>
          </ul>
        </Section>

        <Section title="EmptyState · ErrorState">
          <div className="rounded-card border-line border">
            <EmptyState
              title="아직 담은 위시가 없어요"
              description="장소를 검색해서 위시에 담아보세요"
            />
          </div>
          <div className="rounded-card border-line border">
            <ErrorState onRetry={() => toast('다시 불러왔어요')} />
          </div>
        </Section>
      </div>

      <BottomSheet open={sheetOpen} onClose={() => setSheetOpen(false)} title="채팅방에 공유">
        <p className="text-body-2 text-gray-600">바깥을 누르거나 손잡이를 누르면 닫혀요</p>
        <Button
          className="mt-4"
          fullWidth
          onClick={() => {
            setSheetOpen(false)
            toast('204호 모임에 보냈어요')
          }}
        >
          보내기
        </Button>
      </BottomSheet>

      <ConfirmDialog
        open={confirmOpen}
        title="이 약속을 취소할까요?"
        description="204호 모임 친구들에게도 취소돼요. 장소는 다시 위시로 돌아가요"
        confirmText="약속 취소"
        danger
        onConfirm={() => {
          setConfirmOpen(false)
          toast('약속을 취소했어요')
        }}
        onCancel={() => setConfirmOpen(false)}
      />
    </>
  )
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-3">
      <h2 className="text-caption font-semibold tracking-wide text-gray-500 uppercase">{title}</h2>
      {children}
    </section>
  )
}
