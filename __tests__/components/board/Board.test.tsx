// TC-COMP-Board | 참조: docs/FRONTEND_TASKS.md §5-A
import { render, screen } from '@testing-library/react'
import Board from '@/client/components/board/Board'
import type { BoardData, Ticket } from '@/shared/types'

// ── dnd-kit mock ──────────────────────────────────────────────────────────
jest.mock('@dnd-kit/core', () => ({
  DndContext: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  DragOverlay: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="drag-overlay">{children ?? null}</div>
  ),
  closestCenter: jest.fn(),
  PointerSensor: class {},
  useSensor: jest.fn(),
  useSensors: jest.fn(() => []),
}))

jest.mock('@dnd-kit/sortable', () => ({
  SortableContext: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  verticalListSortingStrategy: 'vertical',
}))

// Column mock: status와 ticket 수를 data 속성으로 노출
jest.mock('@/client/components/board/Column', () => ({
  __esModule: true,
  default: ({
    status,
    tickets,
    onTicketClick,
  }: {
    status: string
    tickets: Ticket[]
    onTicketClick: (t: Ticket) => void
  }) => (
    <div
      data-testid={`col-${status}`}
      data-ticket-count={String(tickets.length)}
    >
      {tickets.map(t => (
        <button key={t.id} onClick={() => onTicketClick(t)}>
          {t.title}
        </button>
      ))}
    </div>
  ),
}))

// TicketCard mock: DragOverlay 내부 렌더링 확인용
jest.mock('@/client/components/board/TicketCard', () => ({
  __esModule: true,
  default: ({ ticket }: { ticket: Ticket }) => (
    <div data-testid="overlay-card">{ticket.title}</div>
  ),
}))

// ── 공통 픽스처 ──────────────────────────────────────────────────────────
const makeTicket = (id: number, status: Ticket['status']): Ticket => ({
  id, title: `티켓-${id}`, description: null, status,
  priority: 'MEDIUM', position: id * 1024,
  plannedStartDate: null, dueDate: null,
  startedAt: null, completedAt: null,
  createdAt: '2026-05-01T00:00:00Z', updatedAt: '2026-05-01T00:00:00Z',
  isOverdue: false,
})

const MOCK_BOARD: BoardData = {
  BACKLOG: [makeTicket(1, 'BACKLOG'), makeTicket(2, 'BACKLOG')],
  TODO: [makeTicket(3, 'TODO')],
  IN_PROGRESS: [makeTicket(4, 'IN_PROGRESS')],
  DONE: [],
}

describe('Board', () => {
  // BO-1: Backlog 사이드바 ──────────────────────────────────────────────
  test('BO-1: BACKLOG 컬럼이 board-sidebar 안에 렌더링', () => {
    render(
      <Board board={MOCK_BOARD} onTicketClick={jest.fn()} onDragEnd={jest.fn()} activeTicket={null} />,
    )
    const sidebar = screen.getByTestId('board-sidebar')
    expect(sidebar).toContainElement(screen.getByTestId('col-BACKLOG'))
  })

  // BO-2: 메인 3컬럼 ────────────────────────────────────────────────────
  test('BO-2: TODO / IN_PROGRESS / DONE 컬럼이 board-main 안에 렌더링', () => {
    render(
      <Board board={MOCK_BOARD} onTicketClick={jest.fn()} onDragEnd={jest.fn()} activeTicket={null} />,
    )
    const main = screen.getByTestId('board-main')
    expect(main).toContainElement(screen.getByTestId('col-TODO'))
    expect(main).toContainElement(screen.getByTestId('col-IN_PROGRESS'))
    expect(main).toContainElement(screen.getByTestId('col-DONE'))
  })

  // BO-3: 각 컬럼에 올바른 티켓 수 전달 ──────────────────────────────────
  test('BO-3: 각 컬럼에 해당 status의 tickets만 전달', () => {
    render(
      <Board board={MOCK_BOARD} onTicketClick={jest.fn()} onDragEnd={jest.fn()} activeTicket={null} />,
    )
    expect(screen.getByTestId('col-BACKLOG')).toHaveAttribute('data-ticket-count', '2')
    expect(screen.getByTestId('col-TODO')).toHaveAttribute('data-ticket-count', '1')
    expect(screen.getByTestId('col-IN_PROGRESS')).toHaveAttribute('data-ticket-count', '1')
    expect(screen.getByTestId('col-DONE')).toHaveAttribute('data-ticket-count', '0')
  })

  // BO-4: DragOverlay ────────────────────────────────────────────────────
  test('BO-4: activeTicket 있음 → DragOverlay에 카드 렌더링', () => {
    const active = makeTicket(1, 'BACKLOG')
    render(
      <Board board={MOCK_BOARD} onTicketClick={jest.fn()} onDragEnd={jest.fn()} activeTicket={active} />,
    )
    const overlay = screen.getByTestId('drag-overlay')
    expect(overlay).toContainElement(screen.getByTestId('overlay-card'))
    expect(screen.getByTestId('overlay-card')).toHaveTextContent('티켓-1')
  })
})
