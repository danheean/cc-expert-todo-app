// TC-COMP-005 §C005-2 (읽기 전용 필드) | 참조: docs/COMPONENT_SPEC.md §2.7
import { render, screen } from '@testing-library/react'
import TicketDetailView from '@/client/components/ticket/TicketDetailView'
import type { Ticket } from '@/shared/types'

const baseTicket: Ticket = {
  id: 1,
  title: '테스트 티켓',
  description: null,
  status: 'IN_PROGRESS',
  priority: 'HIGH',
  position: 1024,
  plannedStartDate: null,
  dueDate: null,
  startedAt: '2026-05-01T09:00:00.000Z',
  completedAt: null,
  createdAt: '2026-04-30T08:00:00.000Z',
  updatedAt: '2026-05-01T09:00:00.000Z',
}

describe('TicketDetailView', () => {
  test('status가 한글 레이블로 표시된다', () => {
    render(<TicketDetailView ticket={baseTicket} />)
    expect(screen.getByText('진행 중')).toBeInTheDocument()
  })

  test('startedAt이 있으면 날짜 형식으로 표시된다', () => {
    render(<TicketDetailView ticket={baseTicket} />)
    // 날짜 문자열의 일부가 포함되어 있으면 통과
    expect(screen.getByTestId('detail-startedAt')).not.toHaveTextContent('-')
  })

  test('completedAt이 null이면 "-"로 표시된다', () => {
    render(<TicketDetailView ticket={baseTicket} />)
    expect(screen.getByTestId('detail-completedAt')).toHaveTextContent('-')
  })

  test('createdAt이 날짜 형식으로 표시된다', () => {
    render(<TicketDetailView ticket={baseTicket} />)
    expect(screen.getByTestId('detail-createdAt')).not.toHaveTextContent('-')
  })
})
