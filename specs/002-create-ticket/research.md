# Research: 티켓 생성 (POST /api/tickets)

**Branch**: `002-create-ticket` | **Date**: 2026-05-15

기존 프로젝트의 기술 스택과 아키텍처가 이미 확정되어 있으므로,
기술 선택에 대한 외부 리서치 없이 코드베이스 분석 기반으로 결정을 확정한다.

---

## Decision 1: Zod 스키마 위치

**Decision**: `src/shared/validations/ticket.ts`에 `createTicketSchema` 정의

**Rationale**: Constitution Principle IV — 클라이언트 폼 검증과 서버 API 검증이 동일한 스키마를 공유해야 한다. `src/shared/`는 양쪽에서 import 가능한 유일한 공유 영역이다.

**Alternatives considered**:
- Route Handler 내부 정의 → 클라이언트와 공유 불가, 중복 발생
- `src/server/` 정의 → 클라이언트에서 import 불가 (Constitution Principle V 위반)

---

## Decision 2: Route Handler 구조

**Decision**: `app/api/tickets/route.ts`에 `POST` 함수를 추가. 검증 실패 시 즉시 400 반환, 성공 시 서비스 호출.

**Rationale**: Constitution Principle V — Route Handler는 "요청 파싱 → 검증 → 서비스 호출 → 응답 반환"만 수행.

**Pattern**:
```typescript
export async function POST(req: NextRequest) {
  const body = await req.json();
  const result = createTicketSchema.safeParse(body);
  if (!result.success) {
    return NextResponse.json(
      { error: { code: 'VALIDATION_ERROR', message: result.error.issues[0].message } },
      { status: 400 }
    );
  }
  const ticket = await createTicket(result.data);
  return NextResponse.json(ticket, { status: 201 });
}
```

---

## Decision 3: position 계산 방식

**Decision**: `ticketService.createTicket()`에서 현재 BACKLOG 칼럼의 `min(position)`을 조회한 후 `- 1024`를 계산. 칼럼이 비어 있으면 `0`.

**Rationale**: 비즈니스 로직은 Service 레이어에 위치해야 한다 (Constitution V). DB 쿼리는 Drizzle ORM으로만 작성.

**Drizzle query pattern**:
```typescript
const minPos = await db
  .select({ min: min(tickets.position) })
  .from(tickets)
  .where(eq(tickets.status, 'BACKLOG'));
const position = minPos[0]?.min != null ? minPos[0].min - 1024 : 0;
```

---

## Decision 4: 에러 응답 형식

**Decision**: 모든 에러는 `{ "error": { "code": string, "message": string } }` 형식. Zod 오류는 첫 번째 이슈 메시지를 사용.

**Rationale**: Constitution Principle III — 통일된 에러 형식 강제.

---

## Decision 5: 테스트 전략

**Decision**: TDD 사이클 적용. `TEST_CASES.md`의 TC-API-001, TC-SRV-001 기준으로 테스트 먼저 작성.

| 테스트 레이어 | 파일 | 범위 |
|-------------|------|------|
| API 단위 | `__tests__/api/tickets.test.ts` | Route Handler (mock service) |
| 서비스 단위 | `__tests__/services/ticketService.test.ts` | createTicket() (mock DB) |

**Rationale**: Constitution Development Workflow — 스펙 → 테스트 → 구현 순서.
