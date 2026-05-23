// TC-COMP-004: TicketForm 컴포넌트 | 참조: docs/TEST_CASES.md §TC-COMP-004
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import TicketForm from '@/client/components/ticket/TicketForm'
import type { Ticket } from '@/shared/types'

const mockOnSubmit = jest.fn()
const mockOnCancel = jest.fn()

const defaultProps = {
  mode: 'create' as const,
  onSubmit: mockOnSubmit,
  onCancel: mockOnCancel,
  isLoading: false,
}

beforeEach(() => {
  jest.clearAllMocks()
})

// C004-1: 생성 모드 — 빈 필드, 우선순위 MEDIUM 기본값
describe('C004-1: 생성 모드 초기 렌더링', () => {
  test('제목 필드가 빈 상태로 렌더링된다', () => {
    render(<TicketForm {...defaultProps} />)
    expect(screen.getByLabelText(/제목/)).toHaveValue('')
  })

  test('우선순위 기본값이 MEDIUM이다', () => {
    render(<TicketForm {...defaultProps} />)
    expect(screen.getByLabelText(/우선순위/)).toHaveValue('MEDIUM')
  })

  test('설명 필드가 빈 상태로 렌더링된다', () => {
    render(<TicketForm {...defaultProps} />)
    expect(screen.getByLabelText(/설명/)).toHaveValue('')
  })
})

// C004-2: 수정 모드 — initialData 반영
describe('C004-2: 수정 모드 초기 데이터 반영', () => {
  const initialData: Partial<Ticket> = {
    title: '기존 제목',
    description: '기존 설명',
    priority: 'HIGH',
    plannedStartDate: '2026-06-01',
    dueDate: '2026-12-31',
  }

  test('제목이 initialData 값으로 채워진다', () => {
    render(<TicketForm {...defaultProps} mode="edit" initialData={initialData} />)
    expect(screen.getByLabelText(/제목/)).toHaveValue('기존 제목')
  })

  test('설명이 initialData 값으로 채워진다', () => {
    render(<TicketForm {...defaultProps} mode="edit" initialData={initialData} />)
    expect(screen.getByLabelText(/설명/)).toHaveValue('기존 설명')
  })

  test('우선순위가 initialData 값(HIGH)으로 선택된다', () => {
    render(<TicketForm {...defaultProps} mode="edit" initialData={initialData} />)
    expect(screen.getByLabelText(/우선순위/)).toHaveValue('HIGH')
  })

  test('종료예정일이 initialData 값으로 채워진다', () => {
    render(<TicketForm {...defaultProps} mode="edit" initialData={initialData} />)
    expect(screen.getByLabelText(/종료예정일/)).toHaveValue('2026-12-31')
  })
})

// C004-3: 빈 제목 제출 → 에러 메시지
describe('C004-3: 빈 제목 유효성 검증', () => {
  test('빈 제목으로 제출 시 "제목을 입력해주세요" 에러가 표시된다', async () => {
    const user = userEvent.setup()
    render(<TicketForm {...defaultProps} />)

    await user.click(screen.getByRole('button', { name: /저장|생성|확인/i }))

    await waitFor(() => {
      expect(screen.getByText('제목을 입력해주세요')).toBeInTheDocument()
    })
    expect(mockOnSubmit).not.toHaveBeenCalled()
  })

  test('공백만 입력한 제목으로 제출 시 에러가 표시된다', async () => {
    const user = userEvent.setup()
    render(<TicketForm {...defaultProps} />)

    await user.type(screen.getByLabelText(/제목/), '   ')
    await user.click(screen.getByRole('button', { name: /저장|생성|확인/i }))

    await waitFor(() => {
      expect(screen.getByText('제목을 입력해주세요')).toBeInTheDocument()
    })
    expect(mockOnSubmit).not.toHaveBeenCalled()
  })
})

// C004-4: 과거 종료예정일 → 에러 메시지
describe('C004-4: 종료예정일 유효성 검증', () => {
  test('과거 날짜 입력 시 "종료예정일은 오늘 이후 날짜를 선택해주세요" 에러가 표시된다', async () => {
    const user = userEvent.setup()
    render(<TicketForm {...defaultProps} />)

    await user.type(screen.getByLabelText(/제목/), '테스트 제목')
    await user.type(screen.getByLabelText(/종료예정일/), '2020-01-01')
    await user.click(screen.getByRole('button', { name: /저장|생성|확인/i }))

    await waitFor(() => {
      expect(
        screen.getByText('종료예정일은 오늘 이후 날짜를 선택해주세요')
      ).toBeInTheDocument()
    })
    expect(mockOnSubmit).not.toHaveBeenCalled()
  })
})

// C004-5: plannedStartDate date input 렌더링
describe('C004-5: 시작예정일 필드 렌더링', () => {
  test('생성 모드에서 시작예정일 date input이 렌더링된다', () => {
    render(<TicketForm {...defaultProps} />)
    const input = screen.getByLabelText(/시작예정일/)
    expect(input).toBeInTheDocument()
    expect(input).toHaveAttribute('type', 'date')
  })

  test('수정 모드에서 시작예정일 date input이 렌더링된다', () => {
    render(<TicketForm {...defaultProps} mode="edit" />)
    const input = screen.getByLabelText(/시작예정일/)
    expect(input).toBeInTheDocument()
    expect(input).toHaveAttribute('type', 'date')
  })
})

// C004-6: 정상 제출 → onSubmit 호출 + 데이터 확인
describe('C004-6: 정상 제출', () => {
  test('필수 필드 입력 후 제출하면 onSubmit이 호출된다', async () => {
    const user = userEvent.setup()
    render(<TicketForm {...defaultProps} />)

    await user.type(screen.getByLabelText(/제목/), '새 할 일')
    await user.click(screen.getByRole('button', { name: /저장|생성|확인/i }))

    await waitFor(() => {
      expect(mockOnSubmit).toHaveBeenCalledTimes(1)
    })
  })

  test('제출 데이터에 입력한 제목이 포함된다', async () => {
    const user = userEvent.setup()
    render(<TicketForm {...defaultProps} />)

    await user.type(screen.getByLabelText(/제목/), '새 할 일')
    await user.click(screen.getByRole('button', { name: /저장|생성|확인/i }))

    await waitFor(() => {
      expect(mockOnSubmit).toHaveBeenCalledWith(
        expect.objectContaining({ title: '새 할 일' })
      )
    })
  })

  test('제출 데이터에 선택한 우선순위가 포함된다', async () => {
    const user = userEvent.setup()
    render(<TicketForm {...defaultProps} />)

    await user.type(screen.getByLabelText(/제목/), '새 할 일')
    await user.selectOptions(screen.getByLabelText(/우선순위/), 'HIGH')
    await user.click(screen.getByRole('button', { name: /저장|생성|확인/i }))

    await waitFor(() => {
      expect(mockOnSubmit).toHaveBeenCalledWith(
        expect.objectContaining({ priority: 'HIGH' })
      )
    })
  })
})

// C004-7: isLoading=true → 버튼 비활성화
describe('C004-7: 로딩 상태', () => {
  test('isLoading=true일 때 제출 버튼이 비활성화된다', () => {
    render(<TicketForm {...defaultProps} isLoading={true} />)
    expect(screen.getByRole('button', { name: /저장|생성|확인/i })).toBeDisabled()
  })

  test('isLoading=false일 때 제출 버튼이 활성화된다', () => {
    render(<TicketForm {...defaultProps} isLoading={false} />)
    expect(screen.getByRole('button', { name: /저장|생성|확인/i })).toBeEnabled()
  })
})
