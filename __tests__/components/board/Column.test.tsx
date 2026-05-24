// TC-COMP-Column | 참조: docs/FRONTEND_TASKS.md §3-B
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Column from '@/client/components/board/Column'
import type { Ticket } from '@/shared/types'

// ── dnd-kit mock ──────────────────────────────────────────────────────────
jest.mock('@dnd-kit/core', () => ({
  useDroppable: jest.fn().mockReturnValue({ setNodeRef: jest.fn(), isOver: false }),
}))

jest.mock('@dnd-kit/sortable', () => ({
  SortableContext: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  verticalListSortingStrategy: 'vertical',
}))

// TicketCard를 mock 처리해 useSortable 의존성 제거
jest.mock('@/client/components/board/TicketCard', () => ({
  __esModule: true,
  default: ({ ticket, onTicketClick }: { ticket: Ticket; onTicketClick: (t: Ticket) => void }) => (
    <div
      data-testid="ticket-card"
      data-ticket-id={String(ticket.id)}
      role="button"
      onClick={() => onTicketClick(ticket)}
    >
      {ticket.title}
    </div>
  ),
}))

// ── 공통 픽스처 ──────────────────────────────────────────────────────────
const MOCK_TICKETS: Ticket[] = [
  {
    id: 1, title: '첫 번째 티켓', description: null, status: 'TODO',
    priority: 'MEDIUM', position: 0, plannedStartDate: null, dueDate: null,
    startedAt: null, completedAt: null,
    createdAt: '2026-05-01T00:00:00Z', updatedAt: '2026-05-01T00:00:00Z',
    isOverdue: false,
  },
  {
    id: 2, title: '두 번째 티켓', description: null, status: 'TODO',
    priority: 'HIGH', position: 1024, plannedStartDate: null, dueDate: null,
    startedAt: null, completedAt: null,
    createdAt: '2026-05-01T00:00:00Z', updatedAt: '2026-05-01T00:00:00Z',
    isOverdue: false,
  },
]

type UseDroppableMock = { useDroppable: jest.Mock }
const droppableMock = jest.requireMock('@dnd-kit/core') as UseDroppableMock

describe('Column', () => {
  beforeEach(() => {
    droppableMock.useDroppable.mockReturnValue({ setNodeRef: jest.fn(), isOver: false })
  })

  // CO-1: 빈 컬럼 안내 ──────────────────────────────────────────────────
  test('CO-1: tickets=[] → "이 칼럼에 티켓이 없습니다" 안내 텍스트', () => {
    render(<Column status="TODO" tickets={[]} onTicketClick={jest.fn()} />)
    expect(screen.getByText('이 칼럼에 티켓이 없습니다')).toBeInTheDocument()
  })

  // CO-2: 티켓 있을 때 안내 텍스트 없음 ───────────────────────────────────
  test('CO-2: tickets 있을 때 → 빈 컬럼 안내 미표시', () => {
    render(<Column status="TODO" tickets={MOCK_TICKETS} onTicketClick={jest.fn()} />)
    expect(screen.queryByText('이 칼럼에 티켓이 없습니다')).not.toBeInTheDocument()
  })

  // CO-3: 티켓 카드 렌더링 ────────────────────────────────────────────────
  test('CO-3: tickets 배열 → TicketCard를 tickets 수만큼 렌더링', () => {
    render(<Column status="TODO" tickets={MOCK_TICKETS} onTicketClick={jest.fn()} />)
    expect(screen.getAllByTestId('ticket-card')).toHaveLength(2)
    expect(screen.getByText('첫 번째 티켓')).toBeInTheDocument()
    expect(screen.getByText('두 번째 티켓')).toBeInTheDocument()
  })

  // CO-4: isOver=false → drag-over 클래스 없음 ─────────────────────────────
  test('CO-4: isOver=false → column--drag-over 클래스 없음', () => {
    render(<Column status="TODO" tickets={[]} onTicketClick={jest.fn()} />)
    // column 루트(data-testid="column")에 drag-over 없음
    expect(screen.getByTestId('column-TODO')).not.toHaveClass('column--drag-over')
  })

  // CO-5: isOver=true → drag-over 클래스 ────────────────────────────────────
  test('CO-5: isOver=true → column--drag-over 클래스 적용', () => {
    droppableMock.useDroppable.mockReturnValue({ setNodeRef: jest.fn(), isOver: true })
    render(<Column status="TODO" tickets={[]} onTicketClick={jest.fn()} />)
    expect(screen.getByTestId('column-TODO')).toHaveClass('column--drag-over')
  })

  // CO-6: 카드 클릭 → onTicketClick ──────────────────────────────────────
  test('CO-6: 카드 클릭 → onTicketClick(ticket) 호출', async () => {
    const onTicketClick = jest.fn()
    render(<Column status="TODO" tickets={MOCK_TICKETS} onTicketClick={onTicketClick} />)
    await userEvent.click(screen.getAllByTestId('ticket-card')[0])
    expect(onTicketClick).toHaveBeenCalledWith(MOCK_TICKETS[0])
  })

  // CO-7: ColumnHeader 렌더링 ─────────────────────────────────────────────
  test('CO-7: ColumnHeader 렌더링 — 칼럼 제목과 카운트 표시', () => {
    render(<Column status="IN_PROGRESS" tickets={MOCK_TICKETS} onTicketClick={jest.fn()} />)
    expect(screen.getByText('진행 중')).toBeInTheDocument()   // COLUMN_LABELS
    expect(screen.getByText('2')).toBeInTheDocument()         // count badge
  })

  // CO-8: 루트 클래스 ────────────────────────────────────────────────────
  test('CO-8: 루트 엘리먼트에 column 클래스 포함', () => {
    render(<Column status="BACKLOG" tickets={[]} onTicketClick={jest.fn()} />)
    expect(screen.getByTestId('column-BACKLOG')).toHaveClass('column')
  })
})
