# B-Only 프론트엔드 컨벤션

> UMC 11th B-Only · 프론트엔드 3명 · **v0.9 초안 (회의에서 확정)** · 2026-12-21

> **처음엔 0 · 1 · 2 · 8번만 읽어도 돼요.** 나머지는 작업하면서 필요할 때 찾아봐요.
>
> 이 문서는 **초안**이에요. 💡 표시는 흔히 쓰는 방식으로 먼저 채워 둔 **제안**이라, 다른 의견이 있으면 회의나 이 문서를 고치는 PR로 말해 주세요 (맨 아래 14번).

---

## 0. 한눈에 보기

| 항목 | 정한 내용 |
|---|---|
| 서비스 | ✅ 친구 모임 전용 모바일 웹(PWA). 위시 → 약속 → 모먼트 |
| 기준 문서 | 노션 **기능명세서 (MVP v0.3)** + 같은 페이지의 **정책서**(P-로 시작하는 ID), UX 라이팅 가이드, 피그마 **"MVP 버전 와이어프레임"**(흐름·상태) + **"디자인 최종"**(실제 디자인) |
| 디자인 | 화면 **375 × 812**(피그마 "디자인 최종"), 폰트 **Pretendard**. ⏳ **색상 값은 디자인 최종본이 나오면** 반영해요 |
| 코드 리뷰 | ✅ **CodeRabbit**(AI 자동 리뷰) + 팀원 1명 승인 |
| 스택 | 💡 React 19 · Vite · TypeScript(strict) · React Router · TanStack Query · Zustand · axios · MSW · dayjs |
| 스타일 | ✅ **Tailwind CSS v4** |
| 패키지 매니저 | ✅ **npm** |
| Node | 💡 **24 LTS** (`.nvmrc`) |
| 지도 | ✅ 바탕 지도 **구글 지도** (`@vis.gl/react-google-maps`) · ⏳ 장소 데이터는 소상공인 상가정보를 우리 DB에 넣는 방향으로 백엔드와 확정 중 |
| 실시간 | 💡 STOMP (WebSocket) |
| 브랜치 | 💡 `main` ← `develop` ← `feature/{이슈번호}-{기능}` |
| 배포 | 💡 Vercel (`main` = 운영, PR마다 미리보기) |
| 마감 | ✅ **1/24까지 마이 제외 전부 (MVP 80%)** · ⏳ 나머지 날짜는 UMC 공식 일정과 확인 필요: 1차 1/10 · 최종 2/10 · 데모데이 2/17~18 |

✅ 확정 · 💡 제안 (회의에서 확정) · ⏳ 정하는 중 · 🔲 아직 안 정함

---

## 1. 역할 분담

| 파트 | 담당자 | 기능 ID | 핵심 기술 |
|---|---|---|---|
| **A · 지도** | | 지도-01~08, 위시-01 | 구글 지도, 커스텀 핀, 바텀시트, 장소 검색 |
| **B · 약속 + 채팅** | | 약속-01~06, 채팅-01~05 | STOMP(WebSocket), dayjs, 실시간 상태 반영 |
| **C · 시작 + 모먼트 + 마이** | | 가입-01~05, 모임-01~05, 모먼트-01~05, 마이-01~10, 공통-01~03 | 카카오 로그인·JWT, 이미지 크롭·업로드, 무한 스크롤, 딥링크 |

- 담당자가 정해지면 이 표와 기능명세서의 **FE 담당자 칸**에 같이 적어요.
- 프론트 소통 대표 (백엔드·PM과 API 명세, 일정 조율 창구):

### 과제별 목표

✅ **1/24(2차)까지 마이 파트를 뺀 기능 전부(MVP 80%)를 끝내요.** 마이와 다듬기는 최종(2/10)에 해요.

| 과제 (마감) | A · 지도 | B · 약속 + 채팅 | C · 시작 + 모먼트 + 마이 |
|---|---|---|---|
| 💡 **1차** ~1/10 (절반) | 지도-01~04 (지도 · 핀 · 필터 · 장소 카드), MSW | 채팅-01·02, STOMP 연결, 약속-01 | 가입-01~05, 모임-01~03 |
| ✅ **2차** ~1/24 (80%) | **지도-01~08, 위시-01 전부** + 실제 API 연동 | **약속-01~06, 채팅-01~05 전부** | **가입 · 모임 · 모먼트 전부, 공통-01~03** |
| **최종** ~2/10 | 버그 수정 · QA | 버그 수정 · QA | **마이-01~10**, 버그 수정 · QA |

- 1차 칸은 2차를 맞추기 위한 중간 지점 제안이에요. 각 파트가 회의에서 조정해요.
- 백엔드 API가 늦어도 멈추지 않게 **MSW로 먼저 만들고**, API가 나오는 대로 바꿔 끼워요.
- C 파트는 2차까지 양이 가장 많아요. 밀리면 A · B가 공통-01~03이나 모먼트 일부를 나눠 맡아요.

---

## 2. 개발 환경

### 처음 한 번

```bash
nvm use            # Node 24 (.nvmrc). nvm이 없으면 Node 24 LTS를 직접 설치
npm install
cp .env.example .env.local     # Windows PowerShell: Copy-Item .env.example .env.local
npm run dev                    # http://localhost:5173  (공통 컴포넌트: /dev/ui)
```

### 명령어

| 명령 | 하는 일 | 언제 |
|---|---|---|
| `npm run dev` | 개발 서버 (MSW 가짜 API 켜짐) | 개발할 때 |
| `npm run lint` | 코드 검사 (oxlint) | PR 전 |
| `npm run format` | 코드 자동 정리 (Prettier + Tailwind 클래스 정렬) | PR 전 |
| `npm run build` | 타입 검사 + 배포용 빌드 | PR 전 |
| `npm run format:check` | 정리 안 된 파일 확인 | CI에서 자동 |

> PR을 올리면 GitHub Actions가 `lint`와 `build`를 자동으로 돌려요. 빨간불이면 머지하지 않아요.

### 규칙

| 항목 | 규칙 |
|---|---|
| 패키지 | **npm만** 써요. `yarn.lock`, `pnpm-lock.yaml`은 올리지 않아요. 패키지를 추가하면 PR 설명에 이유를 적어요 |
| TypeScript | `strict`. `any`는 외부 SDK 타입처럼 꼭 필요할 때만, 이유를 주석으로 남겨요 |
| import | 절대 경로 `@/` (`@/shared/ui`) |
| 에디터 | VS Code. 저장소를 열면 추천 확장(Prettier, Tailwind, oxc)을 설치하라고 떠요. 저장하면 자동 정리돼요 |
| 줄바꿈 | LF로 통일 (`.gitattributes`, `.editorconfig`가 처리해요. Windows도 신경 쓸 필요 없어요) |

### 환경 변수

| 이름 | 내용 |
|---|---|
| `VITE_API_BASE_URL` | 백엔드 주소. 비워 두면 `/api` (MSW) |
| `VITE_WS_URL` | 실시간 채팅 WebSocket 주소 |
| `VITE_KAKAO_JS_KEY` | 카카오 JavaScript 키 (카카오 로그인) |
| `VITE_GOOGLE_MAPS_API_KEY` | 구글 지도 키 (Maps JavaScript API). 없으면 지도 자리에 안내만 나와요 |
| `VITE_GOOGLE_MAP_ID` | 구글 지도 Map ID (커스텀 핀용). 비워 두면 개발용 `DEMO_MAP_ID` |
| `VITE_USE_MOCK` | `true`면 MSW 가짜 API 켜기 (개발 모드에서만) |

- 키는 코드에 직접 쓰지 않아요. `.env.local`은 Git에 올라가지 않아요.
- 💡 실제 키 값은 노션 프론트 페이지(팀원만 보기)에서 공유해요. 공개 채널·이슈·PR에는 올리지 않아요.
- 카카오 콘솔에는 `http://localhost:5173`과 배포 주소를 등록하고, 구글 지도 키에는 **HTTP 리퍼러 제한**으로 같은 주소만 허용해요 (공개 저장소라서 꼭 필요해요).

---

## 3. 💡 폴더 구조

```
src/
├─ app/              # 라우터, Provider, 레이아웃
├─ pages/            # 라우트별 페이지. 조립만 하고 로직은 features에
├─ features/         # 기능별 폴더. 각자 자기 폴더에서 작업해요
│  ├─ map/           #   A (지도, 위시)
│  ├─ plan/          #   B (약속)
│  ├─ chat/          #   B
│  ├─ auth/          #   C
│  ├─ group/         #   C
│  ├─ moment/        #   C
│  └─ my/            #   C
│     ├─ components/
│     ├─ api/        #   API 함수, 쿼리 훅
│     ├─ hooks/
│     └─ types.ts
├─ shared/           # 공통. 바꿀 때는 프론트 전원이 확인해요
│  ├─ ui/            #   Button, BottomSheet, toast, Skeleton, Modal ...
│  ├─ api/           #   axios 인스턴스, 에러 처리, queryKeys
│  ├─ lib/           #   날짜 · 글자 표기, 토큰, 공통 훅
│  ├─ types/         #   여러 파트가 같이 쓰는 타입 (장소, 약속, 메시지)
│  └─ styles/        #   Tailwind 설정과 디자인 토큰 (index.css)
└─ mocks/            # MSW 가짜 API
```

- 다른 파트의 `features/` 폴더는 **직접 고치지 않아요.** 담당자에게 요청하거나 `shared/`로 옮기자고 제안해요.
- 두 파트 이상이 쓰는 컴포넌트·타입은 `shared/`에 둬요.
- `features/A`가 `features/B`의 내부 파일을 import하지 않아요. 꼭 필요하면 B가 `index.ts`로 내보낸 것만 써요.

---

## 4. 💡 이름 규칙

| 대상 | 규칙 | 예 |
|---|---|---|
| 컴포넌트 파일·이름 | PascalCase | `PlaceCard.tsx` |
| 훅 | `use` + PascalCase | `usePlace`, `useSendMessage` |
| 일반 함수·변수 | camelCase | `formatDay`, `selectedPlace` |
| API 함수 | 동사 + 대상 | `getPlace`, `postWish`, `patchProfile`, `deleteWish` |
| 쿼리 훅 | `use` + 대상 + `Query`/`Mutation` | `usePlacesQuery`, `useLikeMutation` |
| 타입 | PascalCase, 접두사 없음 | `Place`, `Plan`, `ChatMessage` |
| Props 타입 | 컴포넌트 이름 + `Props` | `PlaceCardProps` |
| 상수 | UPPER_SNAKE_CASE | `MAX_NUDGE_PER_DAY`, `SEOUL_CITY_HALL` |
| 이벤트 핸들러 | props는 `on~`, 내부 함수는 `handle~` | `onClose`, `handleSubmit` |
| boolean | `is` / `has` / `can` | `isOpened`, `hasResponded`, `canNudge` |
| 폴더 | 소문자, 여러 단어는 kebab-case | `map/`, `place-card/` |
| 라우트 주소 | 소문자, 복수형 | `/map`, `/chats/:groupId` |

- **이름과 상태 값**은 백엔드와 똑같이 써요. 전체 목록은 노션 `Be ↔ Fe 전달 사항`(용어 정리, 상태 값 · ID 정리)에 있어요.
  - 약속은 `plan`, 모임은 `group`, 콕 찌르기는 `nudge`예요. `appointment`, `promise`, `poke`는 쓰지 않아요.
  - 상태 값은 영어 대문자 + 밑줄이에요. 예: `NEGOTIATING`, `NO_OVERLAP`
  - ID는 전부 숫자이고, `id` 대신 `planId`, `groupId`처럼 대상 이름을 붙여요.
- 기능명세서 ID는 주석과 이슈에서 그대로 써요. 예: `// 지도-04 P-카드-01`

---

## 5. 💡 상태 관리 규칙

| 상태 종류 | 어디에 | 예 |
|---|---|---|
| **서버에서 온 데이터** | TanStack Query | 장소, 위시, 약속, 메시지, 모먼트 |
| **여러 화면이 같이 쓰는 앱 상태** | Zustand | 로그인 여부, 현재 모임, 지도 필터 |
| **한 화면에서만 쓰는 상태** | `useState` | 시트 열림, 입력값, 선택한 날짜 |

- **서버 데이터를 Zustand에 복사하지 않아요.** 두 곳에 두면 값이 어긋나요.
- 쿼리 키는 `shared/api/queryKeys.ts`에만 정의해요. 문자열로 직접 쓰지 않아요. 새 키가 필요하면 거기에 추가해요.
- 데이터를 바꾼 뒤에는 관련 쿼리를 `invalidateQueries`로 새로고침해요. 예: 약속 확정 → 장소 목록 새로고침.
- 좋아요·토글은 **낙관적 업데이트**를 쓰고, 실패하면 되돌린 뒤 토스트를 띄워요 (명세 요구사항).

| 공용 store | 파일 | 내용 |
|---|---|---|
| `useAuthStore` | `features/auth/store.ts` | 로그인 여부, 로그인·로그아웃 |
| `useGroupStore` | `features/group/store.ts` | 현재 선택한 모임 |
| `useMapFilterStore` | `features/map/store.ts` | 종류·장소·모임 필터 |

---

## 6. API 연동 규칙

- **axios 인스턴스는 `shared/api/client.ts`의 `api` 하나만** 써요.
  - 토큰 자동 첨부, 401이면 로그아웃 후 `/login`
  - 타임아웃 10초 (공통-02: 10초가 넘으면 실패)
  - 응답의 `result`만 꺼내 주고, 실패하면 `ApiError`(`code`, `status`, `message`)를 던져요
- **API 함수는 각 feature의 `api/` 폴더**에 두고, 컴포넌트에서 axios를 직접 부르지 않아요.
- **응답 타입은 백엔드 API 명세에서 옮겨 적어요.** 명세가 바뀌면 타입부터 고쳐요.
- 응답 형식: UMC 공통 형식 `{ isSuccess, code, message, result }` (⏳ 백엔드와 최종 확인)
- API 명세 위치: ⏳ Swagger 권장 (노션에 링크)
- 백엔드 API가 나오기 전에는 **MSW로 같은 모양의 가짜 응답**을 만들어 개발해요 (`src/mocks/handlers.ts`). API가 나오면 `.env.local`의 `VITE_USE_MOCK=false`로 끄면 돼요.
- ⏳ 2차부터는 **실제 API 연동이 기준**이에요 (UMC Web 가이드라인, 원문 확인 필요).

```ts
// features/map/api/places.ts 예시
import { api } from '@/shared/api/client'
import type { Place } from '@/shared/types'

export const getPlaces = (groupId: number) => api.get<Place[]>(`/groups/${groupId}/places`)
```

### 실시간 (STOMP)

- WebSocket 연결은 **앱 전체에서 하나**만 만들어요 (B, `shared/lib/socket.ts`).
- 구독 주소와 메시지 형식: ⏳ 백엔드와 확정 (제안: 구독 `/sub/groups/{groupId}`, 보내기 `/pub/chat/message`, 메시지에 `type` 필드)
- 약속 상태 변경도 같은 연결로 받으면, 받은 뒤 해당 쿼리를 새로고침해요.

---

## 7. 화면 규칙

### 4가지 상태 (모든 화면 필수)

| 상황 | 보여줄 것 | 공통 컴포넌트 |
|---|---|---|
| 불러오는 중 | 스켈레톤 | `Skeleton` |
| 불러오기 실패 | 실패 안내 + [다시 시도] | `ErrorState` |
| 버튼을 눌러 처리 중 | 버튼 안 스피너, 다시 못 누름 | `<Button loading>` |
| 버튼 처리 실패 | 토스트. **입력한 내용은 지우지 않아요** | `toast()` |

- 빈 상태(데이터 없음)도 피그마에 있는 화면대로 만들어요 (`EmptyState`).
- **0.3초 안에 불러오면 스켈레톤을 안 보여줘요** (깜빡임 방지, P-예외-08) → `useDelayedFlag(query.isPending)` (`@/shared/lib/useDelayedFlag`)
- 10초가 넘으면 실패 (P-예외-08). 실패 문구: 인터넷 끊김 "인터넷 연결을 확인해 주세요" / 서버 오류 "잠시 후 다시 시도해 주세요" (P-예외-02·03)
- 토스트는 약 2초 뒤 사라져요 (P-예외-01).

### 레이아웃

- 모바일 우선. 화면은 피그마 "디자인 최종" 프레임 **375 × 812** 기준이고, 폭은 `index.css`의 `--container-app` 한 곳에서 정해요 (`max-w-app`).
  - 정책서 P-예외-05의 360px보다 디자인(375px)이 최신이라 375px을 따라요.
- PC로 접속하면 가운데 모바일 폭 + 왼쪽에 휴대폰 QR 안내 (P-예외-05, 공통-01).
- 높이는 `h-dvh`, iPhone 아래 안전 영역은 `env(safe-area-inset-bottom)`.
- 터치 영역은 최소 44px.
- 바텀시트·모달은 `BottomSheet`, `Modal`을 쓰면 스크롤과 상관없이 화면에 고정돼요.

### 스타일 (Tailwind)

- 색·글자·둥글기·그림자는 **`shared/styles/index.css`의 `@theme` 토큰으로 만든 클래스만** 써요.
  - ✅ `bg-primary text-body-1 rounded-card`
  - ❌ `bg-[#1d1d1f] text-[14px]` (임의값은 피그마에 토큰이 없을 때만, 이유를 주석으로)
- 토큰 이름은 피그마 **"디자인 최종 > 디자인시스템"** 구조를 따라요.

| 종류 | 토큰 (Tailwind 클래스 예) |
|---|---|
| Main Blue | `blue-light` · `blue-light-hover` · `blue-light-active` · `blue-normal` · `blue-normal-hover` · `blue-normal-active` · `blue-dark` · `blue-dark-hover` · `blue-dark-active` · `blue-darker` (`bg-blue-normal`) |
| Neutral | `text-primary` · `text-secondary` · `text-tertiary` · `border` · `bg-secondary` (`text-text-secondary`, `border-border`) |
| Semantic | `danger` · `warning` · `success` · `info` |
| 글자 | `title-1~3`(H1~H3) · `body-1~3`(B1~B3) · `caption-1~2`(C1~C2) (`text-body-1`) |
| 별칭 | `primary` = `blue-normal`, `line` = `border`, `bg-sub` = `bg-secondary` |

  - 폰트 **Pretendard**는 설치돼 있어요 (`pretendard` 패키지).
  - ⏳ **색 값과 글자 크기는 임시**예요. 디자인 최종본이 나오면 `index.css`의 `@theme` 값만 바꾸는 PR 하나로 반영해요. 그 전까지 화면은 **토큰 이름으로만** 만들어 두면 값이 바뀌어도 고칠 게 없어요.
  - 서브 컬러(보라 · 노랑 계열)는 쓰임새가 정해지면 추가해요.
- 조건부 클래스는 `cn()` (`@/shared/lib/cn`).
- 클래스 순서는 Prettier가 자동으로 정렬해요. 손으로 맞추지 않아요.
- 아이콘은 SVG로 받아 `shared/ui/icons`에 둬요.

### 문구 (UX 라이팅 가이드)

> 원문: 노션 기획안 > **B-Only UX 라이팅 가이드 (MVP) v0.5**. 새 화면을 만들 때 원문을 먼저 확인해요. 아래는 코드에서 자주 쓰는 것만 모았어요.

**말투**
- 해요체. 사람 이름 뒤에는 항상 `님` → `withNim(name)`
- **토스트 · 안내 문구는 끝 마침표 없음.** 두 문장이면 사이에만 마침표 (`폐업한 장소예요. 담아둔 기록은 그대로 남아요`)
- 채팅 메시지는 끝 마침표 있음 (입장 · 모임 생성 같은 한 문장 시스템 메시지는 없음)
- 나간 · 탈퇴한 멤버는 `(알 수 없음)` → `UNKNOWN_MEMBER`

**날짜 · 시간** — `@/shared/lib/date` 함수로만 만들어요

| 쓰는 곳 | 함수 | 결과 |
|---|---|---|
| 약속(다가올 날) | `formatDay` | `10/24 (토)` |
| 확정된 약속 | `formatConfirmedDay` | `10/24 (토) · D-7` · 당일 `10/24 (토) · 오늘` · 15일 이상 남으면 날짜만 |
| 조율 중 기간 | `formatRange` | `10/18 ~ 10/31` |
| 모먼트 · 지난 기록 | `formatPastDay` / `formatVisited` | `9월 20일` / `9월 20일 다녀옴` · 올해가 아니면 `2025년 11월 8일` |
| 알림 시간 | `formatNotificationTime` | `5분 전` → `1시간 전` → `2일 전`(이번 주) → `6월 8일` |
| 시각 | `formatTime` | `오후 3:12` · `오후 7시` |
| 채팅 보낸 시각 · 날짜 알약 | `formatChatTime` / `formatChatDate` | `오후 6:44` / `10월 17일 (토)` |

**숫자 · 장소 · 실패 문구** — `@/shared/lib/text`

| 쓰는 곳 | 함수 | 결과 |
|---|---|---|
| 좋아요 (카드 · 바텀시트) | `formatLikes(3, 4)` | `4명 중 3명이 좋아해요` · 전원이면 `모두 좋아해요` |
| 알림 좋아요 | `formatLikeNotification` | `민지님 외 2명이 좋아해요` |
| 응답 | `formatResponded` / `formatRespondedSentence` | `2/4명 응답` / `4명 중 1명 응답했어요`(채팅 상단 카드) |
| 모먼트 모으는 중 | `formatCollecting` | `모으는 중 2/7명` |
| 주소 | `formatShortAddress` | `성동구 연무장길 41` (구 + 도로명 + 번지, 층 · 호수 없음) |
| 실패 토스트 | `failMessage('위시에 저장하지', error)` | `위시에 저장하지 못했어요. 잠시 후 다시 시도해 주세요` · 인터넷 끊김이면 뒤가 `인터넷 연결을 확인해 주세요` |

**자주 틀리는 것**
- 완료 토스트는 과거형 한 줄: `링크를 복사했어요`, `OO에 보냈어요`, `약속을 취소했어요`
- 버튼은 동사로 끝: `위시에 저장`, `약속 잡기`, `다시 시도` · `더보기`(붙여 씀) / `접기` · `전체`(ALL 안 씀) · `내 위치`
- 화면 글자에서 약속 상태는 '조율 중'이 아니라 **`날짜 정하는 중`** (코드 값은 `NEGOTIATING` 그대로)
- 고르는 시트 제목은 `~를 골라 주세요` (`~할까요?` 안 씀). 되돌릴 수 없는 동작만 확인 질문 + 결과 안내
- 빈 상태는 1줄 `(아직) ~이 없어요` + 2줄 할 수 있는 행동 (`아직 담은 위시가 없어요` / `장소를 검색해서 위시에 담아보세요`)
- 장소 윗줄: 카드 `위시 · 음식점` · 채팅 장소 카드 `음식점 · 서교동` · 검색 목록 `카페 · 성동구 아차산로9길 8`

**아직 안 정해진 것**
- "밤" 표기(`오늘 밤 11:59 공개`)는 몇 시부터인지 → 지금은 오전 · 오후만 씀
- 알림의 "이번 주"는 무슨 요일부터인지 → 지금은 월요일, 1분 안은 `방금 전`으로 둠

---

## 8. Git 규칙

### 저장소

- GitHub 조직 `B-Only` 안에 **프론트 저장소(`b-only-web`)와 백엔드 저장소를 따로** 둬요.

### 💡 브랜치

```
main      ← 배포. 직접 push 금지
develop   ← 개발 통합. 직접 push 금지
feature/{이슈번호}-{기능}   예: feature/12-map-place-card
fix/{이슈번호}-{내용}       예: fix/31-toast-period
```

- 작업 시작 전에 항상 `develop`을 pull 받아요.
- `main`, `develop`은 GitHub 보호 규칙을 켜요 (PR + 승인 1명 + CI 통과).
- `develop` → `main` 머지는 과제 제출 전, 프론트 전원이 확인한 뒤에 해요.

### 💡 커밋 메시지

```
<타입>: <무엇을 했는지 한국어로>

feat: 장소 카드 좋아요 낙관적 업데이트
fix: 토스트 문구 마침표 제거
```

| 타입 | 언제 |
|---|---|
| `feat` | 새 기능 |
| `fix` | 버그 수정 |
| `refactor` | 동작은 같고 코드만 정리 |
| `style` | 포맷 등 (CSS 변경은 `feat`/`fix`) |
| `docs` | 문서 |
| `chore` | 설정, 패키지 |
| `test` | 테스트 |

- 커밋은 작게, 자주. 한 커밋에 한 가지 일만 담아요.

### 💡 이슈

- 제목: `[기능 ID] 기능 이름` 예: `[지도-04] 장소 카드`
- 라벨: `A-지도` `B-약속채팅` `C-시작모먼트마이` `shared` `bug`
- 담당자와 마감일을 꼭 지정해요.
- 템플릿: 기능 개발 · 버그 (`.github/ISSUE_TEMPLATE/`)

### PR

- 💡 **기능 하나 단위로 작게.** 400줄을 넘으면 나눌 수 있는지 먼저 생각해요.
- `develop`으로 올려요. 템플릿(`.github/pull_request_template.md`)을 채워요.
- PR을 올리면 **CodeRabbit이 자동으로 리뷰**해요 (설정: `.coderabbit.yaml`, 한국어).
  - 코드래빗 코멘트는 **고치거나, 안 고치는 이유를 답글로** 남겨요. 무시하고 머지하지 않아요.
  - 다시 리뷰받고 싶으면 PR 코멘트에 `@coderabbitai review`
  - 코드래빗 승인은 사람 승인을 대신하지 않아요.
  - UMC PR 점수가 있으니 **기능 하나 = PR 하나**로 작게 자주 올려요.
- 💡 **나머지 두 명 중 1명이 승인하면 머지**해요. **`shared/`를 바꾼 PR은 두 명 모두** 확인해요.
- 💡 리뷰는 **24시간 안에**. 바로 못 보면 이모지라도 남겨요.
- 머지 방식: 💡 `feature → develop`은 **Squash merge**, `develop → main`은 **Merge commit**

---

## 9. 코드 리뷰

- 순서: **CodeRabbit 자동 리뷰 → 작성자가 반영 → 팀원 리뷰·승인 → Squash merge**

- **무엇을 보나:** 명세대로 동작하는지, 4가지 상태가 있는지, 규칙(폴더, 이름, 상태 관리)을 지켰는지, 다른 파트에 영향이 없는지
- 코멘트 앞에 무게를 표시해요: `[필수]` 고쳐야 머지 · `[제안]` 선택 · `[질문]` 궁금한 점
- 리뷰는 코드에 대한 이야기예요. 질문형으로 부드럽게 써요.

---

## 10. 💡 AI 활용 규칙

- AI로 만든 코드도 **본인이 이해하고 설명할 수 있을 때만** PR에 올려요.
- PR 템플릿에 **AI 사용 여부와 범위**를 적어요.
- 키, 토큰, 팀원 개인정보는 AI에 붙여넣지 않아요.
- AI가 만든 코드도 이 문서의 규칙을 지켜야 해요.

---

## 11. 공통 작업

공통 뼈대는 **이미 들어 있어요.** 새로 만들기 전에 `/dev/ui`와 `src/shared/`를 먼저 확인해요.

| 종류 | 들어 있는 것 |
|---|---|
| `shared/ui` | `Button` · `Spinner` · `Skeleton` · `toast()`/`Toaster` · `BottomSheet`(모달형 · 지도용 접힘/펼침) · `Modal` · `ConfirmDialog` · `Header` · `BottomTab` · `EmptyState` · `ErrorState` · `Overlay` |
| `shared/api` | `api` 인스턴스 · `ApiResponse`/`ApiError` · `queryKeys` · `queryClient` |
| `shared/lib` | 날짜 함수(`date`) · 글자 함수(`text`) · 토큰 저장소 · `cn` · `useDelayedFlag` · `useOnline` |
| `shared/types` | `User` · `Group` · `Place` · `Plan` · `ChatMessage` (초안, 백엔드 명세 나오면 수정) |
| `app` | 라우터 · 레이아웃(탭 있는 화면 / 없는 화면) · 로그인 보호 · Provider |
| 기타 | MSW 예시(`GET /api/me`, `GET /api/groups`) · PR·이슈 템플릿 · GitHub Actions CI · CodeRabbit 설정 · `useDelayedFlag` |

**아직 남은 공통 작업** (담당은 회의에서 정해요)

| 할 일 | 관련 파트 |
|---|---|
| `Input`, `TextArea` (글자 수 표시, 빨간 테두리) | C |
| 이미지 크롭·업로드 (`ImageCropper`) | C |
| STOMP 연결 (`shared/lib/socket.ts`) | B |
| 색 값·글자 크기를 피그마 최종본으로 교체 (디자인 확정 후) | 디자이너와 같이 |
| 아이콘 SVG 모으기 (`shared/ui/icons`) | 전원 |
| Vercel 배포 연결 | 저장소 만든 사람 |

---

## 12. 💡 파트끼리 만나는 곳

| 만나는 곳 | 만드는 사람 → 쓰는 사람 | 약속할 것 |
|---|---|---|
| 장소 카드 [약속 잡기] → 기간 고르기 시트 | B → A | `openPlanSheet({ placeId, groupId })` |
| 약속 확정 → 지도 핀이 약속 핀으로 | B → A | 확정 후 `queryKeys.places(groupId)` 새로고침 |
| 장소 공유 (지도-08) → 채팅 장소 카드 | A → B | `ChatMessage`의 `PLACE` 타입. 공유 카드를 누르면 `useOpenSharedPlace()` (`@/features/map`) |
| 모먼트 공유 (모먼트-05) → 채팅 | C → B | `ChatMessage`의 `MOMENT` 타입 |
| 로그인 정보, 현재 모임 | C → 전원 | `useAuthStore`, `useGroupStore` |
| 사진 크롭·업로드 | C → B | `ImageCropper` props |
| 알림 목록 (지도-07) → 각 화면 이동 | A → 전원 | 아래 라우트 주소 표. 콕 찌르기 알림은 채팅방에 `state: { pickDates: true }`를 넘겨요 → 되는 날 고르기 시트 열기 (B) |
| 장소·약속·메시지 타입 | 전원 | `shared/types/`에 하나만 두기 |

### 라우트 주소

| 주소 | 화면 | 파트 |
|---|---|---|
| `/login`, `/signup/*` | 소개, 로그인, 가입 | C |
| `/i/:code` | 초대 링크 | C |
| `/map` | 지도 홈 | A |
| `/map/search` | 장소 검색 | A |
| `/map/search/result?q=검색어` | 검색 결과 지도 | A |
| `/notifications` | 알림 목록 | A |
| `/chats` | 채팅 목록 | B |
| `/chats/:groupId` | 채팅방 | B |
| `/moments`, `/moments/:momentId` | 모먼트 피드, 상세 | C |
| `/my/*` | 마이, 설정 | C |
| `/dev/ui` | 공통 컴포넌트 모아 보기 (개발 모드만) | 전원 |

---

## 13. 💡 완료 기준 (Definition of Done)

- [ ] 기능명세서의 로직과 결과를 모두 구현했다
- [ ] 명세서에 적힌 피그마 화면 번호를 하나씩 비교했다
- [ ] 4가지 상태와 빈 상태를 처리했다
- [ ] 문구가 UX 라이팅 가이드와 맞다
- [ ] 실제 API로 연동했다 (2차부터)
- [ ] 모바일 크기에서 확인했다 (가능하면 실제 폰)
- [ ] CI(lint, build)가 통과하고 PR 리뷰를 받아 `develop`에 머지했다
- [ ] 노션 taskboard 상태를 바꿨다

---

## 14. 이 문서 바꾸는 법

- 규칙을 바꾸고 싶으면 이 문서를 고치는 PR을 올리고 **프론트 전원이 승인**해요.
- 바뀐 내용은 맨 위 버전을 올리고, 팀 채널에 한 줄로 알려요.

| 버전 | 날짜 | 바뀐 내용 |
|---|---|---|
| v0.9 | 2026-12-21 | 초안 (회의에서 확정 후 v1.0) |
