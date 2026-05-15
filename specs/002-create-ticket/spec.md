# Feature Specification: 티켓 생성 (POST /api/tickets)

**Feature Branch**: `002-create-ticket`

**Created**: 2026-05-15

**Status**: Draft

**Input**: `docs/API_SPEC.md` — POST `/api/tickets` 명세 기반

---

## User Scenarios & Testing

### User Story 1 - 기본 티켓 생성 (Priority: P1)

사용자가 제목만 입력하여 Backlog에 새 티켓을 만들 수 있다.

**Why this priority**: 티켓 생성은 서비스의 핵심 진입 기능으로, 이것 없이는 칸반 보드 자체를 사용할 수 없다.

**Independent Test**: "새 티켓" 버튼 → 제목 입력 → 생성 → Backlog 맨 위에 카드가 나타나는 흐름만으로 완결적으로 검증 가능하다.

**Acceptance Scenarios**:

1. **Given** 제목 "API 문서 작성"을 입력했을 때, **When** 생성 버튼을 누르면, **Then** 201 Created와 함께 status=BACKLOG, priority=MEDIUM인 티켓이 반환된다.
2. **Given** 제목만 입력했을 때, **When** 생성 요청을 보내면, **Then** description/plannedStartDate/dueDate/startedAt/completedAt은 모두 null로 반환된다.
3. **Given** 같은 칼럼에 기존 티켓(position=0)이 있을 때, **When** 새 티켓을 생성하면, **Then** 새 티켓의 position은 기존 티켓보다 1024 작은 값(-1024)이다.

---

### User Story 2 - 상세 정보 포함 티켓 생성 (Priority: P2)

사용자가 설명, 우선순위, 시작예정일, 종료예정일을 함께 입력하여 티켓을 생성할 수 있다.

**Why this priority**: 기본 생성이 동작한 후 상세 정보 입력으로 업무 관리 가치를 높인다.

**Independent Test**: 모든 선택 필드를 채워 생성 요청을 보내고, 응답에 해당 값들이 정확히 반영됐는지 확인하는 것으로 독립 검증 가능하다.

**Acceptance Scenarios**:

1. **Given** 제목, 설명, priority=HIGH, dueDate=오늘 이후를 입력했을 때, **When** 생성하면, **Then** 응답에 해당 값들이 정확히 포함된다.
2. **Given** 오늘보다 과거 날짜를 dueDate로 입력했을 때, **When** 생성 요청을 보내면, **Then** 400과 함께 "종료예정일은 오늘 이후 날짜를 선택해주세요" 메시지가 반환된다.

---

### User Story 3 - 입력 검증 실패 처리 (Priority: P3)

잘못된 입력에 대해 명확한 오류 메시지를 받을 수 있다.

**Why this priority**: 기본 생성 흐름이 동작한 뒤 방어적 검증으로 데이터 무결성을 보장한다.

**Independent Test**: 각 필드별 경계값(빈 제목, 200자 초과, 잘못된 priority 등)으로 요청을 보내 오류 응답을 확인하는 것으로 독립 검증 가능하다.

**Acceptance Scenarios**:

1. **Given** 제목을 비웠을 때, **When** 생성 요청을 보내면, **Then** 400 + `{ "error": { "code": "VALIDATION_ERROR", "message": "제목을 입력해주세요" } }`.
2. **Given** 제목이 200자를 초과했을 때, **When** 생성 요청을 보내면, **Then** 400 + `{ "error": { "code": "VALIDATION_ERROR", "message": "제목은 200자 이내로 입력해주세요" } }`.
3. **Given** 공백만 있는 제목을 보냈을 때, **When** 생성 요청을 보내면, **Then** 400 + "제목을 입력해주세요".
4. **Given** 설명이 1000자를 초과했을 때, **When** 생성 요청을 보내면, **Then** 400 + "설명은 1000자 이내로 입력해주세요".
5. **Given** priority에 "URGENT" 같은 잘못된 값을 보냈을 때, **When** 생성 요청을 보내면, **Then** 400 + "우선순위는 LOW, MEDIUM, HIGH 중 선택해주세요".

---

### Edge Cases

- 칼럼에 티켓이 없을 때 생성하면 position = 0.
- 동시에 두 티켓을 생성할 경우 position 충돌 없이 각각 올바른 순서를 가져야 한다.
- 제목이 정확히 200자인 경우 → 성공.
- 설명이 정확히 1000자인 경우 → 성공.

---

## Requirements

### Functional Requirements

- **FR-001-a**: 시스템은 `POST /api/tickets` 요청을 수신하면 새 티켓을 생성하고 201 Created를 반환해야 한다.
- **FR-001-b**: 생성 시 `status`는 항상 `BACKLOG`로 설정되어야 한다. 요청 body에 status를 포함하더라도 무시한다.
- **FR-001-c**: 생성 시 `priority` 미입력 시 기본값은 `MEDIUM`이다.
- **FR-001-d**: 생성 시 `position`은 해당 칼럼에 티켓이 있으면 `min(position) - 1024`, 없으면 `0`이어야 한다.
- **FR-001-e**: `title`은 필수 필드이며, 1~200자이고 공백만으로 구성될 수 없다.
- **FR-001-f**: `description`은 선택 필드이며 최대 1000자이다.
- **FR-001-g**: `priority`는 선택 필드이며 `LOW`, `MEDIUM`, `HIGH` 중 하나여야 한다.
- **FR-001-h**: `plannedStartDate`, `dueDate`는 선택 필드이며 `YYYY-MM-DD` 형식이어야 한다.
- **FR-001-i**: `dueDate`는 오늘 이후 날짜여야 한다.
- **FR-001-j**: 검증 실패 시 `{ "error": { "code": "VALIDATION_ERROR", "message": "..." } }` 형식으로 400을 반환해야 한다.
- **FR-001-k**: `createdAt`, `updatedAt`은 시스템이 자동으로 현재 시각으로 설정한다.
- **FR-001-l**: `startedAt`, `completedAt`은 생성 시 항상 `null`이다.

### Key Entities

- **Ticket**: id(자동증가), title, description, status, priority, position, plannedStartDate, dueDate, startedAt, completedAt, createdAt, updatedAt

---

## Success Criteria

### Measurable Outcomes

- **SC-001**: 유효한 요청에 대해 200ms 이내에 201 Created와 전체 티켓 데이터를 반환한다.
- **SC-002**: 제목 누락/초과, 설명 초과, 잘못된 priority, 과거 dueDate 등 6가지 검증 오류 조건에서 모두 올바른 에러 메시지를 반환한다.
- **SC-003**: 생성된 티켓이 Backlog 칼럼 맨 위(가장 작은 position)에 배치된다.
- **SC-004**: 100건 연속 생성 요청에서 position 충돌 없이 모두 고유한 순서를 가진다.

---

## Assumptions

- 단일 사용자 MVP이므로 인증/인가 없이 모든 요청을 허용한다.
- `dueDate` 오늘 이후 검증은 서버의 `Asia/Seoul` 타임존 기준 오늘 날짜와 비교한다.
- 동시 요청으로 인한 position 충돌은 DB 트랜잭션으로 처리하며, MVP 범위에서는 단일 요청 기준으로 테스트한다.
- 응답 형식은 `docs/API_SPEC.md` §1의 Response 201 예시와 정확히 일치해야 한다.
