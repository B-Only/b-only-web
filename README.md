# B-Only Web

친구 모임 전용 모바일 웹(PWA). **위시 → 약속 → 모먼트**

- 기능명세서: 노션 › 기획안 › B-Only 기능명세서 (MVP)
- 디자인: 피그마 › MVP 버전 와이어프레임(흐름·상태) · 디자인 최종(실제 디자인)
- **규칙: [CONVENTION.md](./CONVENTION.md) ← 작업 전에 꼭 읽어 주세요** (초안, 회의에서 확정)

## 시작하기

```bash
# Node 24 (.nvmrc)
npm install
cp .env.example .env.local   # Windows PowerShell: Copy-Item .env.example .env.local
npm run dev                  # http://localhost:5173
```

| 명령 | 하는 일 |
| --- | --- |
| `npm run dev` | 개발 서버 (MSW 가짜 API 켜짐) |
| `npm run build` | 타입 검사 + 배포용 빌드 |
| `npm run lint` | 코드 검사 (oxlint) |
| `npm run format` | 코드 자동 정리 (Prettier) |
| `npm run format:check` | 정리 안 된 파일 확인 (CI에서 실행) |

개발 서버를 켠 뒤 **http://localhost:5173/dev/ui** 에서 공통 컴포넌트를 볼 수 있어요.

## 스택

React 19 · Vite · TypeScript (strict) · Tailwind CSS v4 · React Router · TanStack Query · Zustand · axios · MSW · dayjs · Google Maps (`@vis.gl/react-google-maps`)

npm · Node 24 · Prettier · oxlint · GitHub Actions(CI: lint, format, build) · CodeRabbit(PR 자동 리뷰)

> 화면 375 × 812 · 폰트 Pretendard (피그마 "디자인 최종"). 색 값은 임시예요. 디자인 최종본이 나오면 `src/shared/styles/index.css` 한 곳만 바꿔요.

## 폴더

```
src/
├─ app/        라우터, Provider, 레이아웃
├─ pages/      라우트별 페이지
├─ features/   기능별 폴더 (map · appointment · chat · auth · group · moment · my)
├─ shared/     공통 (ui · api · lib · types · styles)
└─ mocks/      MSW 가짜 API
```

## 파트

담당자는 [CONVENTION.md](./CONVENTION.md) 1번 표에 적어요.

| 파트 | 기능 |
| --- | --- |
| A · 지도 | 지도-01~08, 위시-01 |
| B · 약속 + 채팅 | 약속-01~06, 채팅-01~05 |
| C · 시작 + 모먼트 + 마이 | 가입, 모임, 모먼트, 마이, 공통-01~03 |

## 지금 들어 있는 것 (공통 뼈대)

- `shared/api`: axios 인스턴스(토큰, 10초 타임아웃, 401 처리), `ApiResponse`/`ApiError`, `queryKeys`, `queryClient`
- `shared/ui`: Button, Spinner, Skeleton, toast/Toaster, BottomSheet(모달·지도용 2단계), Modal, ConfirmDialog, Header, BottomTab, EmptyState, ErrorState, Overlay(시트·모달 고정 레이어)
- `shared/lib`: 날짜 · 글자 표기(UX 라이팅 가이드), 토큰 저장소, `cn`, `useDelayedFlag`, `useOnline`
- `shared/types`: User, Group, Place, Appointment, ChatMessage (백엔드 명세 나오면 수정)
- `shared/styles`: 디자인 토큰 (피그마 디자인시스템 구조, 색 값은 임시)
- 스토어: `useAuthStore`, `useGroupStore`, `useMapFilterStore`
- 라우트와 레이아웃, 각 화면 자리(Placeholder)
- MSW 가짜 API 예시 (`GET /api/me`, `GET /api/groups`)
