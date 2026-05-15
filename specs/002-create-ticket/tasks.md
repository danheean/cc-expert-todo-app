---
description: "Task list for 티켓 생성 (POST /api/tickets)"
---

# Tasks: 티켓 생성 (POST /api/tickets)

**Input**: Design documents from `specs/002-create-ticket/`

**Prerequisites**: plan.md ✅, spec.md ✅, research.md ✅, data-model.md ✅, contracts/post-tickets.md ✅

**Tests**: TDD 필수 (Constitution Development Workflow). 각 구현 전 테스트를 먼저 작성한다.

**Organization**: User Story 별로 그룹화하여 각 스토리를 독립적으로 구현·테스트 가능.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: 병렬 실행 가능 (다른 파일, 의존성 없음)
- **[Story]**: 어떤 User Story 태스크인지 (US1, US2, US3)
- 설명에 정확한 파일 경로 포함

---

## Phase 1: Setup

**Purpose**: 공유 인프라 확인 및 테스트 파일 초기 구조 생성

- [x] T001 기존 `src/shared/types/index.ts`에 `CreateTicketInput`, `Ticket` 타입이 없으면 추가
- [x] T002 [P] `__tests__/api/tickets.test.ts` 파일 없으면 생성 (빈 describe 블록만)
- [x] T003 [P] `__tests__/services/ticketService.test.ts` 파일 없으면 생성 (빈 describe 블록만)

---

## Phase 2: Foundational (모든 User Story의 공유 전제)

**Purpose**: Zod 스키마 기본 골격 — US1~US3 모두 이 스키마를 사용하므로 먼저 완성

**⚠️ CRITICAL**: 이 페이즈가 완료되지 않으면 어떤 User Story도 시작할 수 없음

- [x] T004 `src/shared/validations/ticket.ts`에 `createTicketSchema` 기본 골격 작성 (title 필드만, 검증 규칙 없이)
- [x] T005 `src/server/db/schema.ts`에 `tickets` 테이블 스키마가 올바른지 확인 (position, status, priority 필드 존재 여부)

**Checkpoint**: 공유 스키마 골격 준비 완료 → User Story 구현 시작 가능

---

## Phase 3: User Story 1 - 기본 티켓 생성 (Priority: P1) 🎯 MVP

**Goal**: 제목만 입력해 Backlog 칼럼 맨 위에 티켓을 생성하고 201 Created를 받는다

**Independent Test**: `POST /api/tickets { "title": "테스트" }` 요청 시 201과 함께
status=BACKLOG, priority=MEDIUM, position=min-1024 티켓이 반환되면 통과

### 테스트 (Red — 먼저 작성, 반드시 실패 확인 후 구현)

- [x] T006 [P] [US1] `__tests__/services/ticketService.test.ts`에 createTicket() 단위 테스트 작성: title만 전달 시 BACKLOG 티켓 반환 (DB mock)
- [x] T007 [P] [US1] `__tests__/api/tickets.test.ts`에 POST /api/tickets 테스트 작성: title만 있는 body → 201 + 올바른 응답 형식

### 구현 (Green)

- [x] T008 [US1] `src/server/services/ticketService.ts`에 `createTicket()` 구현: BACKLOG min(position)-1024 계산 + Drizzle INSERT
- [x] T009 [US1] `app/api/tickets/route.ts`에 `POST` handler 추가: `req.json()` → `createTicketSchema.safeParse()` → `createTicket()` → `NextResponse.json(ticket, { status: 201 })`

**Checkpoint**: `POST /api/tickets { "title": "..." }` → 201 Created 확인. User Story 1 독립 동작 검증.

---

## Phase 4: User Story 2 - 선택 필드 포함 생성 (Priority: P2)

**Goal**: description, priority, plannedStartDate, dueDate를 함께 전달하면 해당 값들이 저장된다

**Independent Test**: 모든 선택 필드를 채운 요청 → 응답에 해당 값들이 정확히 포함되는지 확인

### 테스트 (Red — 먼저 작성)

- [x] T010 [P] [US2] `__tests__/api/tickets.test.ts`에 선택 필드 포함 테스트 추가: priority=HIGH, dueDate=오늘+1일 → 응답에 해당 값 포함 확인
- [x] T011 [P] [US2] `__tests__/services/ticketService.test.ts`에 선택 필드 전달 시 DB에 저장되는지 테스트 추가

### 구현 (Green)

- [x] T012 [US2] `src/shared/validations/ticket.ts`의 `createTicketSchema`에 선택 필드(description, priority, plannedStartDate, dueDate) 추가 — 기본 타입·포맷만 (검증 규칙은 US3에서)
- [x] T013 [US2] `src/server/services/ticketService.ts`의 `createTicket()`이 선택 필드를 INSERT에 포함하도록 수정

**Checkpoint**: 선택 필드를 포함한 요청이 올바르게 저장·반환되는지 확인. User Story 2 독립 동작 검증.

---

## Phase 5: User Story 3 - 입력 검증 실패 처리 (Priority: P3)

**Goal**: 잘못된 입력 6종에 대해 각각 정확한 에러 메시지와 400을 반환한다

**Independent Test**: 6가지 오류 조건(제목 누락/초과/공백, 설명 초과, 잘못된 priority, 과거 dueDate)에 대해
모두 `{ error: { code: "VALIDATION_ERROR", message: "..." } }` 형식의 400 응답 확인

### 테스트 (Red — 먼저 작성)

- [x] T014 [P] [US3] `__tests__/api/tickets.test.ts`에 6가지 검증 오류 테스트 추가:
  - 제목 누락 → 400 "제목을 입력해주세요"
  - 제목 201자 → 400 "제목은 200자 이내로 입력해주세요"
  - 공백만 있는 제목 → 400 "제목을 입력해주세요"
  - 설명 1001자 → 400 "설명은 1000자 이내로 입력해주세요"
  - priority="URGENT" → 400 "우선순위는 LOW, MEDIUM, HIGH 중 선택해주세요"
  - 과거 dueDate → 400 "종료예정일은 오늘 이후 날짜를 선택해주세요"

### 구현 (Green)

- [x] T015 [US3] `src/shared/validations/ticket.ts`의 `createTicketSchema`에 검증 규칙 완성:
  - title: `min(1)`, `max(200)`, `.trim().min(1)` (공백 거부)
  - description: `max(1000)`
  - priority: `z.enum(['LOW','MEDIUM','HIGH'], { errorMap })` 
  - dueDate: `regex` + `.refine(val => val >= today)` 검증

**Checkpoint**: 6가지 오류 케이스 모두 400 + 올바른 에러 메시지 확인. User Story 3 독립 동작 검증.

---

## Phase N: Polish & Cross-Cutting Concerns

**Purpose**: 전체 품질 확인 및 마무리

- [x] T016 [P] 전체 테스트 실행: `npm run test` — 모든 테스트 통과 확인
- [x] T017 [P] TypeScript 타입 체크: `npm run build` — 타입 오류 없음 확인
- [x] T018 엣지 케이스 수동 확인: Backlog 칼럼이 비어 있을 때 position=0 생성 테스트

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: 즉시 시작 가능
- **Foundational (Phase 2)**: Setup 완료 후 — 모든 User Story 블로킹
- **User Story 1 (Phase 3)**: Foundational 완료 후 시작 가능 — MVP 핵심
- **User Story 2 (Phase 4)**: Foundational 완료 후 시작 (US1과 독립적으로 진행 가능)
- **User Story 3 (Phase 5)**: US2 완료 후 (스키마 확장 이후 검증 규칙 추가)
- **Polish (Phase N)**: 원하는 User Story까지 완료된 후

### User Story Dependencies

- **US1 (P1)**: Foundational 완료 후 — 다른 스토리 의존 없음
- **US2 (P2)**: Foundational 완료 후 — US1과 병렬 가능 (독립적으로 테스트 가능)
- **US3 (P3)**: US2 완료 후 — 스키마가 US2 필드를 포함한 상태에서 검증 규칙 추가

### 각 User Story 내 순서

1. 테스트 먼저 작성 → **반드시 실패 확인**
2. 구현 (최소 코드)
3. 테스트 통과 확인
4. Checkpoint 검증

### 병렬 기회

- T002, T003 (Setup) → 병렬
- T006, T007 (US1 테스트) → 병렬
- T010, T011 (US2 테스트) → 병렬
- T016, T017 (Polish) → 병렬

---

## Parallel Example: User Story 1

```bash
# US1 테스트 동시 작성:
Task: "__tests__/services/ticketService.test.ts에 createTicket() 단위 테스트 작성"
Task: "__tests__/api/tickets.test.ts에 POST /api/tickets 기본 테스트 작성"

# 테스트 실패 확인 후 구현:
Task: "src/server/services/ticketService.ts에 createTicket() 구현"
# (route.ts는 service 완료 후)
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Phase 1: Setup (T001~T003)
2. Phase 2: Foundational (T004~T005)
3. Phase 3: User Story 1 (T006~T009)
4. **STOP and VALIDATE**: `POST /api/tickets { "title": "..." }` → 201 확인
5. 동작 확인 후 US2, US3으로 확장

### Incremental Delivery

- US1 완료 → 기본 티켓 생성 동작 (MVP)
- US2 추가 → 상세 정보 포함 생성 가능
- US3 추가 → 완전한 입력 검증

---

## Notes

- `[P]` 태스크 = 다른 파일, 의존성 없음 → 병렬 실행 가능
- `[Story]` 레이블이 해당 태스크를 특정 User Story에 매핑
- 각 User Story는 독립적으로 완료·테스트 가능
- **테스트 먼저 실패 확인 후 구현** (TDD Red-Green-Refactor)
- 각 Checkpoint에서 독립 검증 후 다음 스토리로 진행
- `console.log` 커밋 금지
