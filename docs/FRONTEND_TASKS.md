# Tika — 프런트엔드 구현 태스크

> 기준 문서: docs/COMPONENT_SPEC.md  
> 구현 순서: bottom-up (말단 컴포넌트 → 컨테이너 → 페이지)  
> 개발 방식: TDD (Red → Green → Refactor)

---

## 의존성 그래프

```
[shared/types] [shared/constants] [shared/validations]
      │                │                  │
      └────────────────┴──────────────────┘
                       │ (모든 레이어가 공유)
      ┌────────────────┼──────────────────┐
      ▼                ▼                  ▼
  [Phase 1]        [Phase 2]          [Phase 1]
  Badge            ticketApi          Button
  Modal            useTickets         ConfirmDialog
      │                │
      └───────┬─────────┘
              ▼
          [Phase 3]
          TicketCard (@dnd-kit/sortable + Badge)
          Column     (@dnd-kit/core + TicketCard)
              │
              ▼
          [Phase 4]
          TicketForm  (validations + Button + field)
          TicketModal (Modal + TicketForm + ConfirmDialog + Badge)
          BoardHeader (Button)
          FilterBar   (filter-btn)
              │
              ▼
          [Phase 5]
          Board         (@dnd-kit DndContext + DragOverlay + Column)
          BoardContainer (useTickets + Board + Header + FilterBar + Modals)
          page.tsx       (SSR fetch + BoardContainer)
```

---

## Phase 1: UI Primitives

> 다른 모든 컴포넌트의 기반. 외부 의존성 없음. 먼저 테스트부터 작성한다.

### 1-A. Badge

**파일**: `src/client/components/ui/Badge.tsx`  
**Props**: `priority: TicketPriority`

#### TDD 체크리스트
- [ ] `LOW` → 텍스트 "낮음", `badge--low` 클래스 적용
- [ ] `MEDIUM` → 텍스트 "보통", `badge--medium` 클래스 적용
- [ ] `HIGH` → 텍스트 "높음", `badge--high` 클래스 적용

---

### 1-B. Button

**파일**: `src/client/components/ui/Button.tsx`  
**Props**: `variant: 'primary'|'secondary'|'danger'|'ghost'`, `size?: 'sm'|'md'`, `isLoading?`, `onClick?`, `type?`, `disabled?`

#### TDD 체크리스트
- [ ] variant별 클래스(`btn--primary` 등) 적용 확인
- [ ] `isLoading=true` → 버튼 disabled + "저장 중..." 텍스트
- [ ] `isLoading=false` → onClick 호출됨
- [ ] `size='sm'` → `btn--sm` 클래스 적용

---

### 1-C. Modal

**파일**: `src/client/components/ui/Modal.tsx`  
**Props**: `isOpen: boolean`, `onClose: () => void`, `children: ReactNode`

#### TDD 체크리스트
- [ ] `isOpen=true` → children 렌더링
- [ ] `isOpen=false` → 렌더링 안 됨
- [ ] 배경 오버레이 클릭 → `onClose` 호출
- [ ] ESC 키 → `onClose` 호출
- [ ] 열려있을 때 `document.body` overflow 잠금

---

### 1-D. ConfirmDialog

**파일**: `src/client/components/ui/ConfirmDialog.tsx`  
**Props**: `isOpen`, `message`, `onConfirm`, `onCancel`

#### TDD 체크리스트
- [ ] `isOpen=true` → message, 확인/취소 버튼 렌더링
- [ ] 확인 버튼 클릭 → `onConfirm` 호출
- [ ] 취소 버튼 클릭 → `onCancel` 호출
- [ ] 확인 버튼에 `btn--danger` 스타일 적용

---

## Phase 2: 데이터 레이어

> UI에 독립적. Mock fetch로 단위 테스트 가능.

### 2-A. ticketApi

**파일**: `src/client/api/ticketApi.ts`

#### 구현 함수

| 함수 | 메서드 | 엔드포인트 |
|------|--------|-----------|
| `getTickets()` | GET | `/api/tickets` |
| `createTicket(data)` | POST | `/api/tickets` |
| `updateTicket(id, data)` | PATCH | `/api/tickets/:id` |
| `deleteTicket(id)` | DELETE | `/api/tickets/:id` |
| `reorderTicket(data)` | PATCH | `/api/tickets/reorder` |
| `completeTicket(id)` | PATCH | `/api/tickets/:id/complete` |

#### TDD 체크리스트
- [ ] `getTickets` → GET /api/tickets 호출, BoardData 반환
- [ ] `createTicket` → POST body 포함, Ticket 반환
- [ ] `updateTicket` → PATCH /api/tickets/:id, Ticket 반환
- [ ] `deleteTicket` → DELETE /api/tickets/:id, void 반환
- [ ] `reorderTicket` → PATCH /api/tickets/reorder, Ticket 반환
- [ ] `completeTicket` → PATCH /api/tickets/:id/complete, Ticket 반환
- [ ] 비-OK 응답 → `ApiErrorResponse` 형식으로 throw

---

### 2-B. useTickets

**파일**: `src/client/hooks/useTickets.ts`  
**인터페이스** (COMPONENT_SPEC §4 기준):

```typescript
function useTickets(initialData: BoardData): {
  board: BoardData
  isLoading: boolean
  error: string | null
  create(data: CreateTicketInput): Promise<void>
  update(id: number, data: UpdateTicketInput): Promise<void>
  remove(id: number): Promise<void>
  reorder(ticketId: number, status: ReorderableStatus, position: number): Promise<void>
  complete(id: number): Promise<void>
}
```

#### TDD 체크리스트
- [ ] `initialData`로 초기화, `isLoading=false`, `error=null`
- [ ] `create` → board.BACKLOG 맨 앞에 낙관적 추가 → API 호출
- [ ] `create` 실패 → 이전 board 상태로 롤백
- [ ] `update` → board에서 해당 카드 낙관적 업데이트 → API 호출
- [ ] `remove` → board에서 낙관적 제거 → API 호출
- [ ] `remove` 실패 → 롤백
- [ ] `reorder` → board 낙관적 재배치 → API 호출
- [ ] `reorder` 실패 → 롤백
- [ ] `complete` → 해당 티켓을 board.DONE 맨 앞으로 이동 → API 호출
- [ ] `complete` 실패 → 롤백

---

## Phase 3: 보드 핵심 컴포넌트

> @dnd-kit 적용. 기존 스텁을 DnD 지원으로 재구현.

### 3-A. TicketCard (재구현)

**파일**: `src/client/components/board/TicketCard.tsx`  
**추가**: `useSortable`, `CSS.Transform` (@dnd-kit/sortable)

**Props**: `ticket: Ticket`, `onClick: () => void`

#### TDD 체크리스트
- [ ] 제목(최대 2줄 말줄임), Badge, dueDate 렌더링
- [ ] `isOverdue=true` → "기한 초과" 표시 + `ticket-card--overdue` 스타일
- [ ] `role="button"`, `aria-label="티켓: {title}"` 존재
- [ ] 클릭 → `onClick` 호출
- [ ] `isDragging=true` → `ticket-card--ghost` 클래스 (반투명)

---

### 3-B. Column (재구현)

**파일**: `src/client/components/board/Column.tsx`  
**추가**: `useDroppable`, `SortableContext` (@dnd-kit)

**Props**: `status: TicketStatus`, `tickets: Ticket[]`, `onTicketClick: (ticket: Ticket) => void`

#### TDD 체크리스트
- [ ] 칼럼 제목(COLUMN_LABELS), 상태 도트, 카운트 뱃지 렌더링
- [ ] `tickets.length === 0` → empty state 텍스트 렌더링
- [ ] tickets 배열로 TicketCard 렌더링
- [ ] `isOver=true` (DnD) → `column--drag-over` 클래스 적용
- [ ] 카드 클릭 → `onTicketClick` 호출

---

## Phase 4: 기능 컴포넌트

### 4-A. TicketForm (재구현)

**파일**: `src/client/components/ticket/TicketForm.tsx`  
**추가**: Zod(`createTicketSchema` / `updateTicketSchema`), PRIORITY_LABELS

**Props**: `mode: 'create'|'edit'`, `initialData?: Partial<Ticket>`, `onSubmit`, `onCancel`, `isLoading`

#### TDD 체크리스트
- [ ] 필드 렌더링: title, description, priority select, plannedStartDate, dueDate
- [ ] 빈 title 제출 → "제목을 입력해주세요"
- [ ] title 201자 → "제목은 200자 이내로 입력해주세요"
- [ ] description 1001자 → "설명은 1000자 이내로 입력해주세요"
- [ ] 과거 dueDate → "종료예정일은 오늘 이후 날짜를 선택해주세요"
- [ ] 유효 데이터 제출 → `onSubmit` 올바른 데이터로 호출
- [ ] `isLoading=true` → 버튼 disabled + "저장 중..."
- [ ] `initialData` 제공 시 필드 pre-fill
- [ ] 취소 클릭 → `onCancel` 호출

---

### 4-B. TicketModal

**파일**: `src/client/components/ticket/TicketModal.tsx`  
**Props**: `ticket: Ticket`, `isOpen`, `onClose`, `onUpdate(id, data)`, `onDelete(id)`

#### TDD 체크리스트
- [ ] `isOpen=true` → ticket 정보 렌더링
- [ ] `isOpen=false` → 렌더링 안 됨
- [ ] 읽기전용 필드: status, startedAt, completedAt, createdAt (값 없으면 "-")
- [ ] Priority Badge 렌더링
- [ ] 편집 버튼 클릭 → TicketForm edit 모드 전환
- [ ] TicketForm 제출 → `onUpdate(id, data)` 호출
- [ ] 삭제 버튼 클릭 → ConfirmDialog 표시
- [ ] ConfirmDialog 확인 → `onDelete(id)` 호출 + 모달 닫힘
- [ ] ESC / backdrop 클릭 → `onClose` 호출

---

### 4-C. BoardHeader

**파일**: `src/client/components/board/BoardHeader.tsx`  
**Props**: `onCreateClick: () => void`

#### TDD 체크리스트
- [ ] "새 업무" 버튼 렌더링
- [ ] 검색 input placeholder 렌더링 (disabled, MVP placeholder)
- [ ] "새 업무" 클릭 → `onCreateClick` 호출

---

### 4-D. FilterBar

**파일**: `src/client/components/board/FilterBar.tsx`  
**Props**: `activeFilter: 'all'|'thisWeek'|'overdue'`, `onFilterChange`, `counts: { thisWeek: number; overdue: number }`

#### TDD 체크리스트
- [ ] "이번주 업무"(count), "일정 초과된 업무"(count) 버튼 렌더링
- [ ] `activeFilter='thisWeek'` → "이번주 업무" 버튼에 `filter-btn--active`
- [ ] "이번주 업무" 클릭 (비활성) → `onFilterChange('thisWeek')` 호출
- [ ] "이번주 업무" 클릭 (활성) → `onFilterChange('all')` 호출 (토글 해제)
- [ ] "일정 초과된 업무" 클릭 → `onFilterChange('overdue')` 호출

---

## Phase 5: 컨테이너 + 페이지

### 5-A. Board (재구현)

**파일**: `src/client/components/board/Board.tsx`  
**추가**: `DndContext`, `DragOverlay` (@dnd-kit/core)

**Props**: `board: BoardData`, `onTicketClick: (ticket: Ticket) => void`, `onDragEnd: (event: DragEndEvent) => void`, `activeTicket: Ticket | null`

#### TDD 체크리스트
- [ ] Backlog Column(사이드바) + TODO/IN_PROGRESS/DONE Column 3개 렌더링
- [ ] 각 Column에 올바른 tickets 전달
- [ ] DragOverlay: `activeTicket` 있을 때 floating TicketCard 렌더링
- [ ] 카드 클릭 → `onTicketClick` 호출

---

### 5-B. BoardContainer (신규)

**파일**: `src/client/components/board/BoardContainer.tsx`  
**Props**: `initialData: BoardData`

#### TDD 체크리스트
- [ ] `useTickets(initialData)` 초기화
- [ ] BoardHeader, FilterBar, Board 렌더링
- [ ] "새 업무" 클릭 → TicketForm 생성 모달 열림
- [ ] TicketForm 제출 → `useTickets.create()` 호출 + 모달 닫힘
- [ ] 카드 클릭 → TicketModal 열림 (선택된 티켓 표시)
- [ ] TicketModal onUpdate → `useTickets.update()` 호출
- [ ] TicketModal onDelete → `useTickets.remove()` 호출 + 모달 닫힘
- [ ] DnD DONE 칼럼 드롭 → `useTickets.complete()` 호출
- [ ] DnD 그 외 칼럼 드롭 → `useTickets.reorder()` 호출
- [ ] `activeFilter='thisWeek'` → TODO/IN_PROGRESS 이번 주 dueDate 필터링
- [ ] `activeFilter='overdue'` → isOverdue 티켓만 표시 (BACKLOG 제외)

---

### 5-C. page.tsx (재구현)

**파일**: `app/(board)/page.tsx`

#### 구현 내용
```typescript
// 서버 컴포넌트: 초기 데이터 SSR 로드
export default async function BoardPage() {
  const res = await fetch(`${process.env.NEXT_PUBLIC_URL ?? 'http://localhost:3000'}/api/tickets`)
  const boardData: BoardData = await res.json()
  return <BoardContainer initialData={boardData} />
}
```

#### TDD 체크리스트
- [ ] GET /api/tickets를 서버에서 호출
- [ ] BoardContainer에 `initialData` 전달
- [ ] fetch 실패 시 빈 보드 fallback

---

## 구현 순서 요약

```
Phase 1 (UI Primitives)
  1-A Badge → 1-B Button → 1-C Modal → 1-D ConfirmDialog

Phase 2 (Data Layer)          ← Phase 1과 병행 가능
  2-A ticketApi → 2-B useTickets

Phase 3 (Board Core)          ← Phase 1, 2 완료 후
  3-A TicketCard → 3-B Column

Phase 4 (Feature Components)  ← Phase 3 완료 후
  4-A TicketForm
  4-B TicketModal
  4-C BoardHeader              ← Phase 1 완료 후 독립 진행 가능
  4-D FilterBar                ← Phase 1 완료 후 독립 진행 가능

Phase 5 (Integration)         ← Phase 4 완료 후
  5-A Board → 5-B BoardContainer → 5-C page.tsx
```

---

## 테스트 파일 위치

| 대상 | 테스트 파일 |
|------|------------|
| Badge | `__tests__/components/ui/Badge.test.tsx` |
| Button | `__tests__/components/ui/Button.test.tsx` |
| Modal | `__tests__/components/ui/Modal.test.tsx` |
| ConfirmDialog | `__tests__/components/ui/ConfirmDialog.test.tsx` |
| ticketApi | `__tests__/api/ticketApi.test.ts` |
| useTickets | `__tests__/hooks/useTickets.test.ts` |
| TicketCard | `__tests__/components/board/TicketCard.test.tsx` |
| Column | `__tests__/components/board/Column.test.tsx` |
| TicketForm | `__tests__/components/ticket/TicketForm.test.tsx` |
| TicketModal | `__tests__/components/ticket/TicketModal.test.tsx` |
| BoardHeader | `__tests__/components/board/BoardHeader.test.tsx` |
| FilterBar | `__tests__/components/board/FilterBar.test.tsx` |
| Board | `__tests__/components/board/Board.test.tsx` |
| BoardContainer | `__tests__/components/board/BoardContainer.test.tsx` |
