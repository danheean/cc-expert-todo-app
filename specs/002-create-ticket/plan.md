# Implementation Plan: 티켓 생성 (POST /api/tickets)

**Branch**: `002-create-ticket` | **Date**: 2026-05-15 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/002-create-ticket/spec.md`

## Summary

`POST /api/tickets` 엔드포인트를 구현한다. 사용자가 제목(필수)과 선택 필드를 입력하면 Backlog
칼럼 맨 위(min position - 1024)에 티켓이 생성된다. Route Handler는 요청 파싱·응답만 담당하고,
Zod 검증은 `src/shared/validations/ticket.ts`, 비즈니스 로직은 `src/server/services/ticketService.ts`에 위치한다.

## Technical Context

**Language/Version**: TypeScript 5.x (strict mode)

**Primary Dependencies**: Next.js 15 App Router, Drizzle ORM 0.38.x, Zod 3.x, postgres-js 3.x

**Storage**: PostgreSQL — `tickets` 테이블 (`src/server/db/schema.ts`에 이미 정의됨)

**Testing**: Jest 29.x + React Testing Library 16.x

**Target Platform**: Vercel Serverless (Next.js Route Handlers)

**Project Type**: Web service

**Performance Goals**: API 응답 300ms 이하 (p95) — SC-001

**Constraints**: 서버리스 환경, cold start 최소화 (Drizzle 경량 ORM 선택 이유)

**Scale/Scope**: MVP 단일 사용자, tickets 테이블 단독 운용

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| 원칙 | 준수 여부 | 비고 |
|------|----------|------|
| I. TypeScript Strict | ✅ PASS | `tsconfig.json` strict: true 유지 |
| II. API Contract Compliance | ✅ PASS | `docs/API_SPEC.md` §1 형식 정확히 구현 |
| III. Unified Error Format | ✅ PASS | `{ error: { code, message } }` 전용 errorHandler 사용 |
| IV. Zod Validation | ✅ PASS | `src/shared/validations/ticket.ts`의 `createTicketSchema` 사용 |
| V. Service-Layer Separation | ✅ PASS | Route Handler → Service → DB 계층 분리 |
| Guardrails | ✅ PASS | 파괴적 DB 명령 없음 |

**Gate status**: ✅ 통과 — Phase 0 진행 가능

## Project Structure

### Documentation (this feature)

```text
specs/002-create-ticket/
├── plan.md              # 이 파일
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── contracts/
│   └── post-tickets.md  # Phase 1 output
├── checklists/
│   └── requirements.md
└── tasks.md             # /speckit-tasks 생성
```

### Source Code (repository root)

```text
app/api/tickets/
└── route.ts              # POST /api/tickets handler (수정)

src/shared/
└── validations/
    └── ticket.ts         # createTicketSchema 추가/수정

src/server/
└── services/
    └── ticketService.ts  # createTicket() 메서드 구현

__tests__/
├── api/
│   └── tickets.test.ts   # POST /api/tickets 테스트
└── services/
    └── ticketService.test.ts  # createTicket() 단위 테스트
```

**Structure Decision**: Next.js App Router 기반 단일 프로젝트 구조. Route Handler가
Controller 역할을, `ticketService.ts`가 Service 역할을 담당하는 2-tier 서버 레이어.

## Complexity Tracking

> 헌법 위반 없음 — 이 섹션은 해당 없음
