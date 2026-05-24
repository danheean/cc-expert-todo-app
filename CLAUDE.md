# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 프로젝트 개요
**Tika** (**Ti**cket-based **Ka**nban Board) — 티켓 기반 칸반 보드 TODO 앱.
Next.js App Router 기반으로, 프론트엔드와 백엔드를 디렉토리 수준에서 분리한다.
`src/shared/`에서 타입과 검증 스키마를 공유한다.

칸반 구조: **Backlog (좌측 사이드바)** | **TODO / In Progress / Done (우측 메인 보드)**

## 개발 명령어

```bash
npm run dev           # 개발 서버 실행 (http://localhost:3000)
npm run build         # 프로덕션 빌드
npm run test          # 전체 테스트 실행
npm run test:watch    # 테스트 감시 모드
npm run lint          # ESLint 검사
npm run format        # Prettier 포맷팅
npm run db:generate   # Drizzle 마이그레이션 파일 생성
npm run db:migrate    # 마이그레이션 적용
npm run db:studio     # Drizzle Studio (DB GUI)
npm run db:seed       # 시드 데이터 삽입
```

단일 테스트 파일 실행:
```bash
npx jest __tests__/services/ticketService.test.ts
npx jest --testPathPattern="TicketCard"
```

환경 설정 (`.env.local`에 `POSTGRES_URL` 필요):
```bash
vercel env pull .env.local  # Vercel 환경 변수 가져오기
# 또는 직접: POSTGRES_URL=postgresql://user:pass@localhost:5432/tika
```

## 프로젝트 구조

```
tika/
├── app/
│   ├── api/tickets/
│   │   ├── route.ts              # GET, POST /api/tickets
│   │   ├── [id]/
│   │   │   ├── route.ts          # GET, PATCH, DELETE /api/tickets/:id
│   │   │   └── complete/
│   │   │       └── route.ts      # PATCH /api/tickets/:id/complete
│   │   └── reorder/
│   │       └── route.ts          # PATCH /api/tickets/reorder
│   ├── (board)/
│   │   ├── page.tsx              # 메인 칸반 보드 페이지 (SSR 초기 로드)
│   │   └── layout.tsx
│   ├── layout.tsx                # 루트 레이아웃
│   └── globals.css               # 글로벌 스타일 + Tailwind
├── src/
│   ├── server/                   # 백엔드 전용 (서버에서만 실행)
│   │   ├── services/
│   │   │   └── ticketService.ts  # 비즈니스 로직
│   │   ├── db/
│   │   │   ├── index.ts          # Drizzle 클라이언트 초기화
│   │   │   ├── schema.ts         # DB 스키마 정의
│   │   │   └── seed.ts           # 시드 데이터
│   │   └── middleware/
│   │       ├── errorHandler.ts   # 에러 처리
│   │       └── validate.ts       # Zod 검증 유틸리티
│   ├── client/                   # 프론트엔드 전용 (브라우저에서 실행)
│   │   ├── components/
│   │   │   ├── board/            # Board (DnD 컨텍스트), Column, TicketCard
│   │   │   ├── ticket/           # TicketModal, TicketForm
│   │   │   └── ui/               # Button, Modal, Badge, ConfirmDialog
│   │   ├── hooks/
│   │   │   └── useTickets.ts     # 티켓 CRUD + DnD 상태 관리
│   │   └── api/
│   │       └── ticketApi.ts      # fetch 래퍼 (모든 API 호출 진입점)
│   └── shared/                   # 프론트/백엔드 공유
│       ├── types/index.ts        # Ticket, BoardData, API 타입
│       ├── validations/ticket.ts # Zod 스키마 (폼 + API 검증 공유)
│       └── constants.ts          # 칼럼명, 우선순위 상수
├── __tests__/
│   ├── api/                      # API Route 테스트 (백엔드)
│   ├── services/                 # 서비스 단위 테스트 (백엔드)
│   ├── components/               # 컴포넌트 테스트 (프론트엔드)
│   └── hooks/                    # Hook 테스트 (프론트엔드)
├── docs/                         # 프로젝트 명세 문서
├── drizzle/                      # Drizzle 마이그레이션 파일
├── drizzle.config.ts
├── next.config.ts
├── jest.config.ts
└── tsconfig.json
```

## 기술 스택

| 영역 | 기술 | 버전 |
|------|------|------|
| 프레임워크 | Next.js (App Router) | 15.x |
| 언어 | TypeScript (strict) | 5.x |
| 프론트엔드 | React | 19.x |
| 스타일링 | Tailwind CSS | 4.x |
| 드래그앤드롭 | @dnd-kit/core + @dnd-kit/sortable | 6.x / 8.x |
| ORM | Drizzle ORM | 0.38.x |
| DB | Vercel Postgres (Neon) | - |
| DB 드라이버 | postgres-js (로컬) / @vercel/postgres (프로덕션) | - |
| 검증 | Zod | 3.x |
| 테스트 | Jest + React Testing Library | 29.x / 16.x |
| 마이그레이션 | Drizzle Kit | 0.30.x |
| 배포 | Vercel | - |

> **DB 드라이버 주의**: 현재 `src/server/db/index.ts`는 로컬 개발용 `postgres` (postgres-js) 드라이버를 사용한다.
> Vercel 프로덕션 배포 시 `@vercel/postgres` 드라이버로 전환이 필요하다.

## 프로젝트 문서 (반드시 참조)
- 제품 요구사항: /docs/PRD.md
- 기술 요구사항: /docs/TRD.md
- 상세 요구사항: /docs/REQUIREMENTS.md
- API 명세: /docs/API_SPEC.md
- 데이터 모델: /docs/DATA_MODEL.md
- 컴포넌트 명세: /docs/COMPONENT_SPEC.md
- 테스트 케이스: /docs/TEST_CASES.md
- 디자인 시스템: /docs/DESIGN-KRDS.md (UI 구현 시 반드시 참조 — 색상, 타이포그래피, 컴포넌트 명세)

## 아키텍처 핵심 규칙

### 계층 간 경계
- `src/server/` ↔ `src/client/` 간 직접 import 금지
- `src/shared/`만 양쪽에서 참조 가능 (타입, Zod 스키마, 상수)
- 백엔드 작업 시 `src/client/` 수정 금지 (역방향도 동일)
- 양쪽에 영향을 주는 변경은 `src/shared/` 먼저 수정 후 각각 반영
- Route Handler는 얇게 유지: 요청 파싱 → 서비스 호출 → 응답 반환만

### DnD API 라우팅 (핵심)
드래그앤드롭 시 대상 칼럼에 따라 API가 다르다:
- **Done으로 이동** → `PATCH /api/tickets/:id/complete` (completedAt 자동 설정)
- **Done 외 이동** → `PATCH /api/tickets/reorder` (status/position 변경, startedAt/completedAt 규칙 적용)
- Done으로의 이동에 `/reorder`를 사용하면 안 된다

### startedAt / completedAt 자동 관리 규칙
사용자가 직접 수정 불가. 시스템이 자동 관리:
- TODO로 이동 → `startedAt = 현재 시각`
- TODO → BACKLOG 복귀 → `startedAt = null`
- Done으로 이동 → `completedAt = 현재 시각`
- Done → 다른 칼럼 복귀 → `completedAt = null`

### isOverdue 파생 필드
DB에 저장하지 않고 `GET /api/tickets` 조회 시 서버에서 계산:
```typescript
dueDate < today && status !== 'DONE'
```

### Done 칼럼 24시간 필터
보드 조회 시 서버에서 적용. `completedAt` 기준 24시간 초과 티켓은 응답에서 제외.

### Position 관리 알고리즘
- 새 티켓: 해당 칼럼의 `min(position) - 1024` (맨 위)
- 드래그앤드롭: 인접 카드의 `(prev + next) / 2` 중간값
- 간격이 1 이하로 좁아지면 해당 칼럼 전체 재정렬 (1024 간격)
- 맨 앞: `첫 번째 position - 1024`, 맨 뒤: `마지막 position + 1024`

### 낙관적 업데이트
드래그앤드롭은 즉시 UI에 반영하고 API 호출 후 실패 시 이전 상태로 롤백한다.

### 에러 응답 형식 통일
```json
{ "error": { "code": "TICKET_NOT_FOUND", "message": "티켓을 찾을 수 없습니다" } }
```

## 코딩 컨벤션

### TypeScript (공통)
- strict 모드 사용
- `any` 사용 금지, `unknown` 사용 후 타입 가드
- 인터페이스는 I 접두사 없이 명사로 (예: `Ticket`, `BoardData`)
- enum 대신 `const` 객체 + `typeof` 패턴 사용
- 공유 타입은 반드시 `@/shared/types`에서 import

### 백엔드 (app/api/ + src/server/)
- Zod로 요청 검증 (`shared/validations`에서 import)
- HTTP 상태 코드: 200, 201, 204, 400, 404, 500
- DB 쿼리는 Drizzle ORM으로만 작성 (raw SQL 금지)

### 프론트엔드 (src/client/)
- 함수 컴포넌트 + 화살표 함수
- Props 타입은 컴포넌트 파일 내 정의
- API 호출은 `src/client/api/ticketApi.ts`를 통해서만
- 파일명: PascalCase (예: `TicketCard.tsx`)

## 개발 규칙 (SDD + TDD)

### 명세 우선 (Spec-First)
구현 전 반드시 해당 기능의 스펙 문서를 먼저 확인한다:

1. `/docs/REQUIREMENTS.md` — FR 번호 확인 (FR-001 ~ FR-008)
2. `/docs/API_SPEC.md` — API 엔드포인트, 요청/응답 형식
3. `/docs/COMPONENT_SPEC.md` — 컴포넌트 Props, 이벤트 흐름
4. `/docs/TEST_CASES.md` — 해당 FR의 테스트 케이스 (TC-API-XXX, TC-COMP-XXX, TC-INT-XXX)
5. `/docs/DATA_MODEL.md` — DB 스키마, 비즈니스 규칙

명세에 없는 기능은 구현하지 않는다. 명세가 불명확하면 구현 전에 명세를 먼저 수정한다.

### TDD 사이클 (필수)
- 새 기능 구현 전 `TEST_CASES.md`의 해당 테스트부터 작성
- **Red**: 테스트 코드만 작성, 구현 코드 생성 금지
- **Green**: 테스트를 통과하는 최소한의 코드만 작성, 테스트 코드 수정 금지
- **Refactor**: 코드 개선만, 새 기능 추가 금지, 테스트 통과 유지
- 테스트와 구현을 한 번에 작성하지 말 것 — 반드시 단계별로 진행
- 테스트 실패 시 구현을 수정할 것 (명세 오류인 경우 명세 먼저 수정)

### 금지 사항
- 명세에 없는 기능 임의 추가
- 테스트 코드 삭제 또는 skip
- `any` 타입 사용
- `console.log` 커밋 (디버깅 후 제거)
- `src/client/`에서 직접 DB 접근
- `src/server/`에서 React 관련 코드 작성

<!-- SPECKIT START -->
현재 구현 중인 기능의 상세 계획은 아래 파일을 참조:
`specs/002-create-ticket/plan.md`
<!-- SPECKIT END -->

<!-- CHANGELOG_SUMMARY_START -->
## 최근 변경사항 (최근 14일)

| 날짜 | 브랜치 | 요약 |
|------|--------|------|
| 2026-05-15 | chapter5-final | changelog 스킬 구축 — CHANGELOG.md 자동 기록 시스템 생성 |
<!-- CHANGELOG_SUMMARY_END -->
