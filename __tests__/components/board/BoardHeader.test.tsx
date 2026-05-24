// TC-COMP BoardHeader | 참조: docs/FRONTEND_TASKS.md §4-C
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import BoardHeader from '@/client/components/board/BoardHeader'

const mockOnCreateClick = jest.fn()
const mockOnSearchChange = jest.fn()

const defaultProps = {
  onCreateClick: mockOnCreateClick,
  searchQuery: '',
  onSearchChange: mockOnSearchChange,
}

beforeEach(() => jest.clearAllMocks())

test('"Tika" 로고 타이틀이 렌더링된다', () => {
  render(<BoardHeader {...defaultProps} />)
  expect(screen.getByText('Tika')).toBeInTheDocument()
})

test('"새 업무" 버튼이 렌더링된다', () => {
  render(<BoardHeader {...defaultProps} />)
  expect(screen.getByRole('button', { name: /새 업무/i })).toBeInTheDocument()
})

test('"새 업무" 버튼 클릭 시 onCreateClick이 호출된다', async () => {
  const user = userEvent.setup()
  render(<BoardHeader {...defaultProps} />)

  await user.click(screen.getByRole('button', { name: /새 업무/i }))

  expect(mockOnCreateClick).toHaveBeenCalledTimes(1)
})

test('검색 input이 활성화된 상태로 렌더링된다', () => {
  render(<BoardHeader {...defaultProps} />)
  const input = screen.getByPlaceholderText('검색...')
  expect(input).toBeInTheDocument()
  expect(input).not.toBeDisabled()
})

test('searchQuery가 입력창에 표시된다', () => {
  render(<BoardHeader {...defaultProps} searchQuery="로그인" />)
  expect(screen.getByPlaceholderText('검색...')).toHaveValue('로그인')
})
