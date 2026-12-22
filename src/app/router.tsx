import { lazy, Suspense } from 'react'
import { createBrowserRouter, Navigate } from 'react-router'
import { Placeholder } from '@/pages/Placeholder'
import { PlainLayout, RequireAuth, TabLayout } from './layouts'

// oxlint-disable-next-line react/only-export-components -- 라우터 파일은 컴포넌트를 내보내지 않아요
const DevUiPage = lazy(() => import('@/pages/DevUiPage'))
// oxlint-disable-next-line react/only-export-components
const MapPage = lazy(() => import('@/pages/MapPage')) // 구글 지도 코드는 지도 화면을 열 때 불러와요
// oxlint-disable-next-line react/only-export-components
const MapSearchPage = lazy(() => import('@/pages/MapSearchPage'))
// oxlint-disable-next-line react/only-export-components
const MapSearchResultPage = lazy(() => import('@/pages/MapSearchResultPage'))
// oxlint-disable-next-line react/only-export-components
const NotificationsPage = lazy(() => import('@/pages/NotificationsPage'))

/**
 * 라우트 주소 (컨벤션 문서 12번)
 * 각 담당자는 Placeholder 를 자기 페이지 컴포넌트로 바꿔 주세요.
 */
export const router = createBrowserRouter([
  {
    element: <PlainLayout />,
    children: [
      // C · 시작
      {
        path: '/login',
        element: <Placeholder title="로그인" owner="C" features="가입-01 · 가입-02" />,
      },
      {
        path: '/signup/*',
        element: <Placeholder title="가입" owner="C" features="가입-03 ~ 05" />,
      },
      {
        path: '/i/:code',
        element: <Placeholder title="초대" owner="C" features="모임-03 · 공통-01" />,
      },
    ],
  },
  {
    element: <RequireAuth />,
    children: [
      {
        element: <TabLayout />,
        children: [
          { path: '/', element: <Navigate to="/map" replace /> }, // TODO(C): 공통-01 진입 분기
          {
            path: '/map',
            element: (
              <Suspense>
                <MapPage />
              </Suspense>
            ),
          },
          { path: '/chats', element: <Placeholder title="채팅" owner="B" features="채팅-01" /> },
          {
            path: '/moments',
            element: <Placeholder title="모먼트" owner="C" features="모먼트-01 ~ 05" />,
          },
          { path: '/my', element: <Placeholder title="마이" owner="C" features="마이-01 ~ 10" /> },
        ],
      },
      {
        element: <PlainLayout />,
        children: [
          {
            path: '/map/search',
            element: (
              <Suspense>
                <MapSearchPage />
              </Suspense>
            ),
          },
          {
            path: '/map/search/result', // ?q=검색어
            element: (
              <Suspense>
                <MapSearchResultPage />
              </Suspense>
            ),
          },
          {
            path: '/notifications',
            element: (
              <Suspense>
                <NotificationsPage />
              </Suspense>
            ),
          },
          {
            path: '/chats/:groupId',
            element: (
              <Placeholder title="채팅방" owner="B" features="채팅-02 ~ 05 · 약속-01 ~ 06" back />
            ),
          },
          {
            path: '/moments/:momentId',
            element: <Placeholder title="모먼트 상세" owner="C" features="모먼트-02" back />,
          },
          {
            path: '/my/*',
            element: <Placeholder title="설정" owner="C" features="마이-02 ~ 10" back />,
          },
          ...(import.meta.env.DEV
            ? [
                {
                  path: '/dev/ui',
                  element: (
                    <Suspense>
                      <DevUiPage />
                    </Suspense>
                  ),
                },
              ]
            : []),
        ],
      },
    ],
  },
  {
    element: <PlainLayout />,
    children: [
      {
        path: '*',
        element: (
          <Placeholder title="없는 화면이에요" owner="C" features="공통-01 · 없는 주소" back />
        ),
      },
    ],
  },
])
