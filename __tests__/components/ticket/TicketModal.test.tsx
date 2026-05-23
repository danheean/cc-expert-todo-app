// TC-COMP-005: TicketModal | 참조: docs/TEST_CASES.md §TC-COMP-005
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import TicketModal from '@/client/components/ticket/TicketModal'
import type { Ticket } from '@/shared/types'

const mockTicket: Ticket = {
  id: 42,
  title: '모달 테스트 티켓',
  description: '설명입니다',
  status: 'TODO',
  priority: 'MEDIUM',
  position: 1024,
  plannedStartDate: null,
  dueDate: '2026-12-31',
  startedAt: null,
  completedAt: null,
  createdAt: '2026-05-01T00:00:00.000Z',
  updatedAt: '2026-05-01T00:00:00.000Z',
}

const mockOnClose = jest.fn()
const mockOnUpdate = jest.fn()
const mockOnDelete = jest.fn()

const defaultProps = {
  ticket: mockTicket,
  isOpen: true,
  onClose: mockOnClose,
  onUpdate: mockOnUpdate,
  onDelete: mockOnDelete,
}

beforeEach(() => jest.clearAllMocks())

// C005-1: isOpen에 따라 표시/숨김
describe('C005-1: 열기/닫기', () => {
  test('isOpen=true → 티켓 제목이 렌더링된다', () => {
    render(<TicketModal {...defaultProps} />)
    expect(screen.getByText('모달 테스트 티켓')).toBeInTheDocument()
  })

  test('isOpen=false → 렌더링 안 됨', () => {
    render(<TicketModal {...defaultProps} isOpen={false} />)
    expect(screen.queryByText('모달 테스트 티켓')).not.toBeInTheDocument()
  })
})

// C005-2: 읽기 전용 필드 표시
describe('C005-2: 읽기 전용 필드', () => {
  test('status, startedAt, completedAt, createdAt이 렌더링된다', () => {
    render(<TicketModal {...defaultProps} />)
    // TicketDetailView가 포함되어 있어야 한다
    expect(screen.getByText('TODO')).toBeInTheDocument()
  })
})

// C005-3: 편집 가능 필드 (TicketForm edit 모드)
describe('C005-3: 편집 가능 필드', () => {
  test('편집 버튼 클릭 시 제목 input이 나타난다', async () => {
    const user = userEvent.setup()
    render(<TicketModal {...defaultProps} />)

    await user.click(screen.getByRole('button', { name: /편집/i }))

    expect(screen.getByLabelText(/제목/)).toBeInTheDocument()
  })

  test('편집 모드에서 TicketForm이 initialData로 pre-fill된다', async () => {
    const user = userEvent.setup()
    render(<TicketModal {...defaultProps} />)

    await user.click(screen.getByRole('button', { name: /편집/i }))

    expect(screen.getByLabelText(/제목/)).toHaveValue('모달 테스트 티켓')
  })
})

// C005-4: ESC 닫기 (Modal 컴포넌트 위임)
describe('C005-4: ESC 닫기', () => {
  test('ESC 키 누르면 onClose가 호출된다', async () => {
    const user = userEvent.setup()
    render(<TicketModal {...defaultProps} />)

    await user.keyboard('{Escape}')

    expect(mockOnClose).toHaveBeenCalledTimes(1)
  })
})

// C005-5: 바깥 클릭 닫기 (Modal 컴포넌트 위임)
describe('C005-5: 바깥 클릭 닫기', () => {
  test('오버레이 클릭 시 onClose가 호출된다', async () => {
    const user = userEvent.setup()
    render(<TicketModal {...defaultProps} />)

    await user.click(screen.getByRole('dialog').parentElement!)

    expect(mockOnClose).toHaveBeenCalledTimes(1)
  })
})

// C005-6: 삭제 2단계 확인 흐름
describe('C005-6: 삭제 확인 흐름', () => {
  test('삭제 버튼 클릭 시 ConfirmDialog가 표시된다', async () => {
    const user = userEvent.setup()
    render(<TicketModal {...defaultProps} />)

    await user.click(screen.getByRole('button', { name: /삭제/i }))

    await waitFor(() => {
      expect(screen.getByRole('alertdialog')).toBeInTheDocument()
    })
  })

  test('ConfirmDialog 확인 클릭 시 onDelete(id)가 호출된다', async () => {
    const user = userEvent.setup()
    render(<TicketModal {...defaultProps} />)

    await user.click(screen.getByRole('button', { name: /삭제/i }))
    await user.click(screen.getByRole('button', { name: /확인/i }))

    await waitFor(() => {
      expect(mockOnDelete).toHaveBeenCalledWith(42)
    })
  })

  test('TicketForm 제출 시 onUpdate(id, data)가 호출된다', async () => {
    const user = userEvent.setup()
    render(<TicketModal {...defaultProps} />)

    await user.click(screen.getByRole('button', { name: /편집/i }))

    const titleInput = screen.getByLabelText(/제목/)
    await user.clear(titleInput)
    await user.type(titleInput, '수정된 제목')
    await user.click(screen.getByRole('button', { name: /저장/i }))

    await waitFor(() => {
      expect(mockOnUpdate).toHaveBeenCalledWith(
        42,
        expect.objectContaining({ title: '수정된 제목' })
      )
    })
  })
})
