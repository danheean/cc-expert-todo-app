import React from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import SearchBar from '@/client/components/board/SearchBar'

const mockOnChange = jest.fn()

beforeEach(() => jest.clearAllMocks())

test('검색 input이 placeholder와 함께 렌더링된다', () => {
  render(<SearchBar value="" onChange={mockOnChange} />)
  expect(screen.getByPlaceholderText('검색...')).toBeInTheDocument()
})

test('텍스트 입력 시 input 값이 업데이트되고 onChange가 호출된다', async () => {
  const user = userEvent.setup()
  // controlled 컴포넌트는 stateful wrapper로 테스트
  function Wrapper() {
    const [value, setValue] = React.useState('')
    return <SearchBar value={value} onChange={(v) => { setValue(v); mockOnChange(v) }} />
  }
  render(<Wrapper />)

  await user.type(screen.getByPlaceholderText('검색...'), '로그인')

  expect(screen.getByPlaceholderText('검색...')).toHaveValue('로그인')
  expect(mockOnChange).toHaveBeenLastCalledWith('로그인')
})

test('value가 있을 때 clear 버튼이 렌더링된다', () => {
  render(<SearchBar value="검색중" onChange={mockOnChange} />)
  expect(screen.getByRole('button', { name: /clear|지우기|✕/i })).toBeInTheDocument()
})

test('value가 빈 문자열이면 clear 버튼이 렌더링되지 않는다', () => {
  render(<SearchBar value="" onChange={mockOnChange} />)
  expect(screen.queryByRole('button', { name: /clear|지우기|✕/i })).not.toBeInTheDocument()
})

test('clear 버튼 클릭 시 onChange("")가 호출된다', async () => {
  const user = userEvent.setup()
  render(<SearchBar value="some text" onChange={mockOnChange} />)

  await user.click(screen.getByRole('button', { name: /clear|지우기|✕/i }))

  expect(mockOnChange).toHaveBeenCalledWith('')
})

test('aria-label이 있어서 접근성을 제공한다', () => {
  render(<SearchBar value="" onChange={mockOnChange} />)
  expect(screen.getByRole('searchbox', { name: /검색/i })).toBeInTheDocument()
})
