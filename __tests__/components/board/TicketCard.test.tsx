// TC-COMP-001: TicketCard 컴포넌트 | 참조: docs/TEST_CASES.md §TC-COMP-001
//
// @dnd-kit/sortable mock:
//   useSortable는 DndContext 없이 동작하지 않으므로 전체 mock 처리.
//   isDragging, transform 등은 기본값으로 고정한다.

import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import TicketCard from '@/client/components/board/TicketCard'
import type { Ticket } from '@/shared/types'

jest.mock('@dnd-kit/sortable', () => ({
  useSortable: () => ({
    attributes: {},
    listeners: {},
    setNodeRef: jest.fn(),
    transform: null,
    transition: null,
    isDragging: false,
  }),
}))

jest.mock('@dnd-kit/utilities', () => ({
  CSS: {
    Transform: { toString: jest.fn(() => '') },
  },
}))

/* ── 공통 목 픽스처 ── */
const BASE: Ticket = {
  id: 1,
  title: '기본 티켓 제목',
  description: '설명',
  status: 'TODO',
  priority: 'MEDIUM',
  position: 0,
  plannedStartDate: null,
  dueDate: '2026-12-31',
  startedAt: null,
  completedAt: null,
  createdAt: '2026-05-01T00:00:00Z',
  updatedAt: '2026-05-01T00:00:00Z',
  isOverdue: false,
}

/** 카드 루트 요소를 aria-label로 가져오는 헬퍼 */
function getCard() {
  return screen.getByRole('button', { name: /티켓:/ })
}

describe('TC-COMP-001: TicketCard', () => {
  // ── C001-1 ──────────────────────────────────────────────────────────────
  test('C001-1: 기본 렌더링 — 제목, 우선순위 뱃지, 종료예정일 표시', () => {
    render(<TicketCard ticket={BASE} onTicketClick={jest.fn()} />)

    // 제목
    expect(screen.getByText('기본 티켓 제목')).toBeInTheDocument()

    // 종료예정일
    expect(screen.getByText('2026-12-31')).toBeInTheDocument()

    // 우선순위 뱃지 (data-testid="priority-badge")
    expect(screen.getByTestId('priority-badge')).toBeInTheDocument()
  })

  // ── C001-2 ──────────────────────────────────────────────────────────────
  test('C001-2: isOverdue=true → 카드에 data-overdue="true" 속성', () => {
    render(<TicketCard ticket={{ ...BASE, isOverdue: true }} onTicketClick={jest.fn()} />)

    expect(getCard()).toHaveAttribute('data-overdue', 'true')
  })

  test('C001-2 보완: isOverdue=false → data-overdue 속성 없음', () => {
    render(<TicketCard ticket={{ ...BASE, isOverdue: false }} onTicketClick={jest.fn()} />)

    expect(getCard()).not.toHaveAttribute('data-overdue')
  })

  // ── C001-3 ──────────────────────────────────────────────────────────────
  test('C001-3: status=DONE → ticket-card--done 클래스 적용', () => {
    render(<TicketCard ticket={{ ...BASE, status: 'DONE' }} onTicketClick={jest.fn()} />)

    expect(getCard()).toHaveClass('ticket-card--done')
  })

  test('C001-3 보완: status=TODO → ticket-card--done 클래스 없음', () => {
    render(<TicketCard ticket={{ ...BASE, status: 'TODO' }} onTicketClick={jest.fn()} />)

    expect(getCard()).not.toHaveClass('ticket-card--done')
  })

  // ── C001-4 ──────────────────────────────────────────────────────────────
  test('C001-4: dueDate=null → 날짜 영역 미표시', () => {
    render(<TicketCard ticket={{ ...BASE, dueDate: null }} onTicketClick={jest.fn()} />)

    // 날짜가 DOM에 존재하지 않아야 한다
    expect(screen.queryByTestId('due-date')).not.toBeInTheDocument()
  })

  test('C001-4 보완: dueDate가 있으면 날짜 표시', () => {
    render(<TicketCard ticket={BASE} onTicketClick={jest.fn()} />)

    expect(screen.getByTestId('due-date')).toBeInTheDocument()
    expect(screen.getByText('2026-12-31')).toBeInTheDocument()
  })

  // ── C001-5 ──────────────────────────────────────────────────────────────
  test('C001-5: 카드 클릭 → onTicketClick 호출', async () => {
    const onTicketClick = jest.fn()
    render(<TicketCard ticket={BASE} onTicketClick={onTicketClick} />)

    await userEvent.click(getCard())

    expect(onTicketClick).toHaveBeenCalledTimes(1)
    expect(onTicketClick).toHaveBeenCalledWith(BASE)
  })

  test('C001-5 보완: onClick 미전달 시 클릭해도 에러 없음', async () => {
    render(<TicketCard ticket={BASE} />)

    await expect(userEvent.click(getCard())).resolves.not.toThrow()
  })

  // ── C001-6 ──────────────────────────────────────────────────────────────
  test('C001-6: 200자 긴 제목 → ticket-card__title 클래스(말줄임) 적용', () => {
    const longTitle = '가'.repeat(200)
    render(<TicketCard ticket={{ ...BASE, title: longTitle }} onTicketClick={jest.fn()} />)

    // ticket-card__title 클래스가 말줄임(-webkit-line-clamp) CSS를 담당한다
    expect(screen.getByText(longTitle)).toHaveClass('ticket-card__title')
  })

  // ── C001-7 ──────────────────────────────────────────────────────────────
  test('C001-7: LOW → 뱃지 data-priority="LOW"', () => {
    render(<TicketCard ticket={{ ...BASE, priority: 'LOW' }} onTicketClick={jest.fn()} />)

    expect(screen.getByTestId('priority-badge')).toHaveAttribute('data-priority', 'LOW')
  })

  test('C001-7: MEDIUM → 뱃지 data-priority="MEDIUM"', () => {
    render(<TicketCard ticket={{ ...BASE, priority: 'MEDIUM' }} onTicketClick={jest.fn()} />)

    expect(screen.getByTestId('priority-badge')).toHaveAttribute('data-priority', 'MEDIUM')
  })

  test('C001-7: HIGH → 뱃지 data-priority="HIGH"', () => {
    render(<TicketCard ticket={{ ...BASE, priority: 'HIGH' }} onTicketClick={jest.fn()} />)

    expect(screen.getByTestId('priority-badge')).toHaveAttribute('data-priority', 'HIGH')
  })

  // ── C001-9 ──────────────────────────────────────────────────────────────
  test('C001-9: description 있음 → ticket-card__description 클래스로 텍스트 노출', () => {
    render(<TicketCard ticket={{ ...BASE, description: '작업 설명입니다' }} onTicketClick={jest.fn()} />)

    const desc = screen.getByText('작업 설명입니다')
    expect(desc).toBeInTheDocument()
    expect(desc).toHaveClass('ticket-card__description')
  })

  test('C001-9 보완: description=null → 설명 영역 미노출', () => {
    render(<TicketCard ticket={{ ...BASE, description: null }} onTicketClick={jest.fn()} />)

    expect(screen.queryByText('설명')).not.toBeInTheDocument()
    expect(document.querySelector('.ticket-card__description')).not.toBeInTheDocument()
  })

  // ── C001-8 ──────────────────────────────────────────────────────────────
  test('C001-8: 루트 div에 suppressHydrationWarning 적용 — DnD aria-describedby 불일치 대응', () => {
    const { container } = render(<TicketCard ticket={BASE} />)
    const rootEl = container.firstChild as HTMLElement
    // React 19: DOM 노드에 __reactProps$xxx 키로 React props 저장
    const propsKey = Object.keys(rootEl).find(k => k.startsWith('__reactProps$'))
    const reactProps = propsKey ? (rootEl as any)[propsKey] : {}
    expect(reactProps.suppressHydrationWarning).toBe(true)
  })
})
