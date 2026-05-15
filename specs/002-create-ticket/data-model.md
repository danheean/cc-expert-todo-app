# Data Model: 티켓 생성 (POST /api/tickets)

**Branch**: `002-create-ticket` | **Date**: 2026-05-15

---

## Entity: Ticket

`tickets` 테이블은 `src/server/db/schema.ts`에 이미 정의되어 있다.
이 기능에서 새로 추가하는 필드는 없다.

### 관련 필드 (생성 시 사용)

| 필드 | DB 타입 | Drizzle 타입 | 입력 주체 | 생성 시 기본값 |
|------|---------|-------------|----------|--------------|
| id | SERIAL | serial (PK) | 시스템 | 자동증가 |
| title | VARCHAR(200) | varchar(200) | 사용자 (필수) | — |
| description | TEXT | text | 사용자 (선택) | null |
| status | VARCHAR(20) | varchar(20) | 시스템 | 'BACKLOG' |
| priority | VARCHAR(10) | varchar(10) | 사용자 (선택) | 'MEDIUM' |
| position | INTEGER | integer | 시스템 | min(position) - 1024 또는 0 |
| planned_start_date | DATE | date | 사용자 (선택) | null |
| due_date | DATE | date | 사용자 (선택) | null |
| started_at | TIMESTAMP | timestamp | 시스템 | null |
| completed_at | TIMESTAMP | timestamp | 시스템 | null |
| created_at | TIMESTAMP | timestamp | 시스템 | now() |
| updated_at | TIMESTAMP | timestamp | 시스템 | now() |

### 불변 규칙

- `status`는 생성 시 항상 `BACKLOG`. 요청 body에 status가 포함되어도 무시한다.
- `startedAt`, `completedAt`은 생성 시 항상 `null`. 시스템이 자동 관리한다.
- `position`은 Route Handler가 아닌 Service에서 계산한다.

---

## Validation Rules (Zod → `createTicketSchema`)

`src/shared/validations/ticket.ts`에 정의. 클라이언트 폼과 서버 API 공유.

| 필드 | 규칙 | 에러 메시지 |
|------|------|-------------|
| title | 필수, min(1), max(200), trim 후 min(1) | "제목을 입력해주세요" / "제목은 200자 이내로 입력해주세요" |
| description | 선택, max(1000) | "설명은 1000자 이내로 입력해주세요" |
| priority | 선택, enum('LOW','MEDIUM','HIGH') | "우선순위는 LOW, MEDIUM, HIGH 중 선택해주세요" |
| plannedStartDate | 선택, regex(/^\d{4}-\d{2}-\d{2}$/) | — |
| dueDate | 선택, regex + 오늘 이후 검증 | "종료예정일은 오늘 이후 날짜를 선택해주세요" |

---

## State Transition

생성 시 상태는 항상 `BACKLOG`에서 시작한다.

```
[생성] → BACKLOG
         ↓ (드래그앤드롭)
        TODO → IN_PROGRESS → DONE
```

---

## Position 알고리즘

```
생성 시:
  IF BACKLOG 칼럼이 비어 있음:
    position = 0
  ELSE:
    position = min(BACKLOG.position) - 1024
```

동시 생성 충돌은 MVP 범위에서 단일 요청 기준으로 처리.
실제 충돌 시 Drizzle 트랜잭션으로 atomicity 보장.
