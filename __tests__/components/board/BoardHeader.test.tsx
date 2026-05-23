// TC-COMP BoardHeader | 참조: docs/FRONTEND_TASKS.md §4-C
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import BoardHeader from '@/client/components/board/BoardHeader'

const mockOnCreateClick = jest.fn()

beforeEach(() => jest.clearAllMocks())

test('"Tika" 로고 타이틀이 렌더링된다', () => {
  render(<BoardHeader onCreateClick={mockOnCreateClick} />)
  expect(screen.getByText('Tika')).toBeInTheDocument()
})

test('"새 업무" 버튼이 렌더링된다', () => {
  render(<BoardHeader onCreateClick={mockOnCreateClick} />)
  expect(screen.getByRole('button', { name: /새 업무/i })).toBeInTheDocument()
})

test('"새 업무" 버튼 클릭 시 onCreateClick이 호출된다', async () => {
  const user = userEvent.setup()
  render(<BoardHeader onCreateClick={mockOnCreateClick} />)

  await user.click(screen.getByRole('button', { name: /새 업무/i }))

  expect(mockOnCreateClick).toHaveBeenCalledTimes(1)
})

test('검색 input이 placeholder와 함께 렌더링되고 비활성화되어 있다', () => {
  render(<BoardHeader onCreateClick={mockOnCreateClick} />)
  const input = screen.getByPlaceholderText(/검색/)
  expect(input).toBeInTheDocument()
  expect(input).toBeDisabled()
})
