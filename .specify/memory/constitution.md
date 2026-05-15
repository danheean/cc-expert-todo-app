<!-- Constitution Sync Impact Report
Version: 1.0.0 → 1.1.0
Bump type: MINOR — new section added (Guardrails)

Added sections:
  - Guardrails (new): destructive DB, Git, package, filesystem command prohibitions

Modified sections: None
Removed sections: None

Templates reviewed:
  ✅ plan-template.md — no update needed; guardrails are agent-level constraints
  ✅ spec-template.md — no update needed
  ✅ tasks-template.md — no update needed; task format unchanged

Deferred items: None
-->

# Tika Constitution

## Core Principles

### I. TypeScript Strict (NON-NEGOTIABLE)

모든 코드는 TypeScript strict 모드로 작성한다. `any` 타입 사용은 금지이며,
`unknown` 사용 후 타입 가드로 좁혀야 한다.

**Non-negotiable rules**:
- `"strict": true` in `tsconfig.json` — MUST NOT be disabled
- `any` is FORBIDDEN in application code; use `unknown` and narrow safely
- All exported functions and public APIs MUST have explicit parameter and return types
- Shared types MUST live in `src/shared/types/index.ts` and be imported from there
- `enum` is FORBIDDEN; use `const` object + `typeof` pattern instead

### II. API Contract Compliance

모든 API 응답은 `docs/API_SPEC.md`에 정의된 형식을 정확히 따른다.
명세에 없는 필드를 추가하거나 명세에 있는 필드를 누락해서는 안 된다.

**Non-negotiable rules**:
- Every response shape MUST match the corresponding entry in `docs/API_SPEC.md` exactly
- HTTP status codes MUST follow the spec: 200, 201, 204, 400, 404, 500
- Success and error response shapes MUST NOT deviate from the spec without amending the spec first
- Any API change requires updating `docs/API_SPEC.md` BEFORE implementation

### III. Unified Error Response Format

모든 에러 응답은 반드시 `{ "error": { "code": string, "message": string } }` 형식으로 반환한다.

**Non-negotiable rules**:
- All error responses MUST use: `{ "error": { "code": string, "message": string } }`
- `code` MUST be UPPER_SNAKE_CASE (e.g., `TICKET_NOT_FOUND`, `VALIDATION_ERROR`)
- Raw error objects, stack traces, or implementation details MUST NOT be returned to clients
- All 4xx and 5xx responses MUST include this error envelope — no plain strings or bare status

### IV. Zod Validation at All Boundaries

모든 외부 입력(API 요청 body, query params, path params)은 `src/shared/validations/`의
Zod 스키마로 검증한다. 클라이언트(폼)와 서버(Route Handler) 모두 동일한 스키마를 사용한다.

**Non-negotiable rules**:
- All API request validation MUST use Zod schemas from `src/shared/validations/`
- Client-side form validation and server-side API validation MUST use the same schema
- Validation MUST occur at the Route Handler boundary before calling any service function
- Zod validation failure MUST return 400 with the unified error format (Principle III)
- Unvalidated input MUST NOT be passed to service functions

### V. Service-Layer Separation

모든 비즈니스 로직은 `src/server/services/`에 위치한다. Route Handler는 요청 파싱,
서비스 호출, 응답 반환만 수행한다. DB 쿼리는 서비스 레이어에서만 작성한다.

**Non-negotiable rules**:
- Business logic MUST live in `src/server/services/` — not in Route Handlers
- Route Handlers MUST follow: parse request → validate (IV) → call service → return response
- DB queries (Drizzle ORM) MUST be written only inside service functions
- Raw SQL is FORBIDDEN; all DB access MUST use Drizzle ORM
- `src/client/` MUST NOT import from `src/server/`; the API is the only bridge
- `src/server/` MUST NOT import from `src/client/`

## Architecture Constraints

These constraints enforce the layered architecture defined in `docs/TRD.md`.

- **Layer boundary**: `src/server/` ↔ `src/client/` cross-imports are FORBIDDEN in both directions
- **Shared code**: Only `src/shared/` (types, Zod schemas, constants) may be imported by both layers
- **API client**: All client-side API calls MUST go through `src/client/api/ticketApi.ts`
- **DnD routing**: Done-column moves MUST use `PATCH /api/tickets/:id/complete`;
  `/reorder` MUST NOT be used for Done-column moves
- **Derived fields**: `isOverdue` is computed server-side on read — NEVER stored in the DB
- **Done filter**: Done column MUST only return tickets with `completedAt` within the last 24 hours
- **startedAt / completedAt**: MUST be managed automatically by the system — not editable by users

## Guardrails

AI 코딩 에이전트가 실수로 위험한 작업을 수행하지 않도록 명시적으로 금지하는 규칙들이다.
**이 규칙들은 어떤 상황에서도 위반할 수 없다.**

### Database

| Command | Rule |
|---------|------|
| `DROP TABLE`, `DROP DATABASE` | FORBIDDEN — absolutely prohibited |
| `TRUNCATE` | FORBIDDEN — absolutely prohibited |
| `DELETE FROM` without `WHERE` | FORBIDDEN — absolutely prohibited |
| `ALTER TABLE DROP COLUMN` | REQUIRES explicit user approval before execution |

**Safety rules**:
- Any delete or reset operation MUST request user approval first
- Before any deletion, MUST explain the backup or recovery path
- If test data exists, fix with targeted SQL — NEVER reset the whole DB
- Automated changes to production DB are FORBIDDEN under any circumstances

### Git

| Command | Rule |
|---------|------|
| `git push --force` | FORBIDDEN — absolutely prohibited |
| `git reset --hard` | FORBIDDEN — absolutely prohibited |
| `git clean -fd` | REQUIRES user confirmation before execution |
| `git branch -D main` or `git branch -D master` | FORBIDDEN — absolutely prohibited |

### Package Management

| Command | Rule |
|---------|------|
| `npm audit fix --force` | FORBIDDEN — absolutely prohibited |
| `rm -rf node_modules && npm install` | REQUIRES user confirmation before execution |
| Automatic major-version upgrades | FORBIDDEN — must be proposed and confirmed explicitly |

### Filesystem

| Command | Rule |
|---------|------|
| `rm -rf /` or any root-path deletion | FORBIDDEN — absolutely prohibited |
| Modifying files outside the project directory | FORBIDDEN — absolutely prohibited |
| Deleting `.env` files | REQUIRES user confirmation before execution |
| Deleting the entire `src/` directory | FORBIDDEN — absolutely prohibited |

### General Safety Principles

- Before any destructive action (deletion, reset, overwrite), MUST obtain user confirmation
- For irreversible operations, MUST explain the recovery path BEFORE executing
- Destructive commands inside automated scripts MUST NOT be executed without user review
- Any action that seems unusual or risky MUST be explained to the user and confirmed before proceeding

## Development Workflow

Code MUST NOT be written before the relevant spec is consulted.

**Spec-First order** (consult in this sequence before every implementation):
1. `docs/REQUIREMENTS.md` — identify the FR number (FR-001~FR-008)
2. `docs/API_SPEC.md` — endpoint contract, request/response shape
3. `docs/COMPONENT_SPEC.md` — component props and event flow
4. `docs/TEST_CASES.md` — test case IDs to implement (TC-API-XXX, TC-COMP-XXX, TC-INT-XXX)
5. `docs/DATA_MODEL.md` — DB schema and business rules

**TDD cycle (MANDATORY)**:
1. Write the failing test from `TEST_CASES.md` first (**Red**)
2. Write the minimum code to make the test pass (**Green**)
3. Refactor — no new features, keep all tests passing (**Refactor**)

**Prohibited**:
- Implementing features not in the spec without amending the spec first
- Deleting or skipping tests
- Using `any` type
- Committing `console.log` statements
- Accessing DB from `src/client/`
- Writing React code in `src/server/`

## Governance

This Constitution supersedes all other coding practices in this repository.
No convention or configuration may contradict these principles without a formal amendment.

**Amendment procedure**:
1. Propose the change with a written rationale
2. Update `docs/` specs if the amendment affects API contracts, data model, or components
3. Increment the version following semantic versioning:
   - MAJOR: principle removal or backward-incompatible redefinition
   - MINOR: new principle or materially expanded guidance
   - PATCH: clarification, wording, or typo fix
4. Update the `Last Amended` date to today

**Compliance**: Every implementation task MUST verify compliance with all five Core Principles
and the Guardrails before marking complete. Violations found in code review MUST be fixed
before merge.

**Guidance file**: `CLAUDE.md` at project root is the runtime development guidance document
and MUST remain consistent with this Constitution.

**Version**: 1.1.0 | **Ratified**: 2026-05-15 | **Last Amended**: 2026-05-15
