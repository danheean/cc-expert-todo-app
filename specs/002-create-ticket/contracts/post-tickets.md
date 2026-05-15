# Contract: POST /api/tickets

**Source**: `docs/API_SPEC.md` §1
**Branch**: `002-create-ticket`

---

## Endpoint

```
POST /api/tickets
Content-Type: application/json
```

---

## Request Body

```typescript
type CreateTicketInput = {
  title: string;              // 필수, 1~200자, 공백만 불가
  description?: string;       // 선택, 최대 1000자
  priority?: 'LOW' | 'MEDIUM' | 'HIGH';  // 선택, 기본값 MEDIUM
  plannedStartDate?: string;  // 선택, YYYY-MM-DD
  dueDate?: string;           // 선택, YYYY-MM-DD, 오늘 이후
};
```

### 최소 요청 (제목만)

```json
{ "title": "새 할 일" }
```

### 전체 필드 요청

```json
{
  "title": "API 설계 문서 작성",
  "description": "REST API 엔드포인트와 요청/응답 형식을 정의한다",
  "priority": "HIGH",
  "plannedStartDate": "2026-02-10",
  "dueDate": "2026-02-15"
}
```

---

## Success Response — 201 Created

```typescript
type TicketResponse = {
  id: number;
  title: string;
  description: string | null;
  status: 'BACKLOG';          // 항상 BACKLOG
  priority: 'LOW' | 'MEDIUM' | 'HIGH';
  position: number;
  plannedStartDate: string | null;   // YYYY-MM-DD
  dueDate: string | null;            // YYYY-MM-DD
  startedAt: null;            // 항상 null (생성 시)
  completedAt: null;          // 항상 null (생성 시)
  createdAt: string;          // ISO 8601
  updatedAt: string;          // ISO 8601
};
```

```json
{
  "id": 1,
  "title": "API 설계 문서 작성",
  "description": "REST API 엔드포인트와 요청/응답 형식을 정의한다",
  "status": "BACKLOG",
  "priority": "HIGH",
  "position": -1024,
  "plannedStartDate": "2026-02-10",
  "dueDate": "2026-02-15",
  "startedAt": null,
  "completedAt": null,
  "createdAt": "2026-02-01T09:00:00.000Z",
  "updatedAt": "2026-02-01T09:00:00.000Z"
}
```

---

## Error Responses — 400 Bad Request

모든 에러 응답 형식 (Constitution Principle III):

```json
{ "error": { "code": "VALIDATION_ERROR", "message": "..." } }
```

| 조건 | message |
|------|---------|
| 제목 누락 | "제목을 입력해주세요" |
| 제목 200자 초과 | "제목은 200자 이내로 입력해주세요" |
| 제목 공백만 입력 | "제목을 입력해주세요" |
| 설명 1000자 초과 | "설명은 1000자 이내로 입력해주세요" |
| 잘못된 priority 값 | "우선순위는 LOW, MEDIUM, HIGH 중 선택해주세요" |
| 과거 dueDate | "종료예정일은 오늘 이후 날짜를 선택해주세요" |

---

## Implementation Flow

```
NextRequest (POST /api/tickets)
  ↓
route.ts: body = await req.json()
  ↓
route.ts: createTicketSchema.safeParse(body)
  ├─ FAIL → 400 { error: { code: 'VALIDATION_ERROR', message } }
  └─ OK   ↓
ticketService.createTicket(data)
  ↓
db: SELECT min(position) FROM tickets WHERE status='BACKLOG'
  ↓
db: INSERT INTO tickets (...) VALUES (...)
  ↓
route.ts: NextResponse.json(ticket, { status: 201 })
```

---

## Files to Create/Modify

| 파일 | 작업 | 내용 |
|------|------|------|
| `src/shared/validations/ticket.ts` | 수정 | `createTicketSchema` 추가 |
| `src/shared/types/index.ts` | 수정 | `CreateTicketInput`, `Ticket` 타입 확인/추가 |
| `src/server/services/ticketService.ts` | 수정 | `createTicket()` 메서드 구현 |
| `app/api/tickets/route.ts` | 수정 | `POST` handler 추가 |
| `__tests__/api/tickets.test.ts` | 생성 | POST 엔드포인트 테스트 |
| `__tests__/services/ticketService.test.ts` | 수정 | createTicket() 단위 테스트 |
