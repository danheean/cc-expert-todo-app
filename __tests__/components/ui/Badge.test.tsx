// TC-COMP-Badge: PriorityBadge + DueDateBadge | 참조: docs/FRONTEND_TASKS.md §1-A
import { render, screen } from '@testing-library/react'
import { PriorityBadge, DueDateBadge } from '@/client/components/ui/Badge'

describe('PriorityBadge', () => {
  test('LOW → 텍스트 "낮음" + badge--low 클래스', () => {
    render(<PriorityBadge priority="LOW" />)
    const el = screen.getByText('낮음')
    expect(el).toBeInTheDocument()
    expect(el).toHaveClass('badge', 'badge--low')
  })

  test('MEDIUM → 텍스트 "보통" + badge--medium 클래스', () => {
    render(<PriorityBadge priority="MEDIUM" />)
    const el = screen.getByText('보통')
    expect(el).toHaveClass('badge', 'badge--medium')
  })

  test('HIGH → 텍스트 "높음" + badge--high 클래스', () => {
    render(<PriorityBadge priority="HIGH" />)
    const el = screen.getByText('높음')
    expect(el).toHaveClass('badge', 'badge--high')
  })

  test('모든 priority에 공통 badge 클래스 포함', () => {
    const { rerender } = render(<PriorityBadge priority="LOW" />)
    expect(screen.getByText('낮음')).toHaveClass('badge')
    rerender(<PriorityBadge priority="HIGH" />)
    expect(screen.getByText('높음')).toHaveClass('badge')
  })
})

describe('DueDateBadge', () => {
  test('dueDate가 있으면 날짜 텍스트 렌더링', () => {
    render(<DueDateBadge dueDate="2026-12-31" />)
    expect(screen.getByText('2026-12-31')).toBeInTheDocument()
  })

  test('dueDate=null → 아무것도 렌더링하지 않음', () => {
    const { container } = render(<DueDateBadge dueDate={null} />)
    expect(container).toBeEmptyDOMElement()
  })

  test('isOverdue=true → ticket-card__due--overdue 클래스 추가', () => {
    render(<DueDateBadge dueDate="2026-05-01" isOverdue />)
    expect(screen.getByText('2026-05-01')).toHaveClass('ticket-card__due--overdue')
  })

  test('isOverdue=false → overdue 클래스 없음', () => {
    render(<DueDateBadge dueDate="2026-12-31" isOverdue={false} />)
    expect(screen.getByText('2026-12-31')).not.toHaveClass('ticket-card__due--overdue')
  })
})
