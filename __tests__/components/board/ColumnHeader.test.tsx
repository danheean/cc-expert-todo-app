// TC-COMP-ColumnHeader | 참조: docs/FRONTEND_TASKS.md §3-B (Column 하위)
import { render, screen } from '@testing-library/react'
import ColumnHeader from '@/client/components/board/ColumnHeader'

describe('ColumnHeader', () => {
  test('CH-1: BACKLOG → COLUMN_LABELS "백로그" 텍스트', () => {
    render(<ColumnHeader status="BACKLOG" count={3} />)
    expect(screen.getByText('백로그')).toBeInTheDocument()
  })

  test('CH-2: IN_PROGRESS → "진행 중" 텍스트', () => {
    render(<ColumnHeader status="IN_PROGRESS" count={1} />)
    expect(screen.getByText('진행 중')).toBeInTheDocument()
  })

  test('CH-3: count=5 → 카운트 뱃지에 "5" 표시', () => {
    render(<ColumnHeader status="TODO" count={5} />)
    expect(screen.getByText('5')).toBeInTheDocument()
  })

  test('CH-4: count=0 → 카운트 뱃지에 "0" 표시', () => {
    render(<ColumnHeader status="DONE" count={0} />)
    expect(screen.getByText('0')).toBeInTheDocument()
  })
})
