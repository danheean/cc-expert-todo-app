// TC-COMP FilterBar | 참조: docs/FRONTEND_TASKS.md §4-D
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import FilterBar from '@/client/components/board/FilterBar'

const mockOnFilterChange = jest.fn()

const defaultProps = {
  activeFilter: 'all' as const,
  onFilterChange: mockOnFilterChange,
  counts: { thisWeek: 3, overdue: 2 },
}

beforeEach(() => jest.clearAllMocks())

test('"이번주 업무" 버튼이 카운트(3)와 함께 렌더링된다', () => {
  render(<FilterBar {...defaultProps} />)
  expect(screen.getByText(/이번주 업무/)).toBeInTheDocument()
  expect(screen.getByText('3')).toBeInTheDocument()
})

test('"일정 초과" 버튼이 카운트(2)와 함께 렌더링된다', () => {
  render(<FilterBar {...defaultProps} />)
  expect(screen.getByText(/일정 초과/)).toBeInTheDocument()
  expect(screen.getByText('2')).toBeInTheDocument()
})

test('비활성 필터 클릭 → onFilterChange("thisWeek") 호출', async () => {
  const user = userEvent.setup()
  render(<FilterBar {...defaultProps} />)

  await user.click(screen.getByText(/이번주 업무/))

  expect(mockOnFilterChange).toHaveBeenCalledWith('thisWeek')
})

test('비활성 필터 클릭 → onFilterChange("overdue") 호출', async () => {
  const user = userEvent.setup()
  render(<FilterBar {...defaultProps} />)

  await user.click(screen.getByText(/일정 초과/))

  expect(mockOnFilterChange).toHaveBeenCalledWith('overdue')
})

test('활성 필터를 다시 클릭하면 onFilterChange("all")이 호출된다 (토글 해제)', async () => {
  const user = userEvent.setup()
  render(<FilterBar {...defaultProps} activeFilter="thisWeek" />)

  await user.click(screen.getByText(/이번주 업무/))

  expect(mockOnFilterChange).toHaveBeenCalledWith('all')
})

test('activeFilter="thisWeek"이면 "이번주 업무" 버튼에 filter-btn--active 클래스가 적용된다', () => {
  render(<FilterBar {...defaultProps} activeFilter="thisWeek" />)
  expect(screen.getByText(/이번주 업무/).closest('button')).toHaveClass('filter-btn--active')
})
