// TC-COMP-Button: Button UI 컴포넌트 | 참조: docs/FRONTEND_TASKS.md §1-B
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Button from '@/client/components/ui/Button'

describe('Button — variant CSS 클래스', () => {
  test('variant=primary → btn--primary 클래스 적용', () => {
    render(<Button variant="primary">확인</Button>)
    expect(screen.getByRole('button')).toHaveClass('btn--primary')
  })

  test('variant=secondary → btn--secondary 클래스 적용', () => {
    render(<Button variant="secondary">취소</Button>)
    expect(screen.getByRole('button')).toHaveClass('btn--secondary')
  })

  test('variant=danger → btn--danger 클래스 적용', () => {
    render(<Button variant="danger">삭제</Button>)
    expect(screen.getByRole('button')).toHaveClass('btn--danger')
  })

  test('variant=ghost → btn--ghost 클래스 적용', () => {
    render(<Button variant="ghost">닫기</Button>)
    expect(screen.getByRole('button')).toHaveClass('btn--ghost')
  })

  test('모든 variant에 공통 btn 클래스 포함', () => {
    const { rerender } = render(<Button variant="primary">확인</Button>)
    expect(screen.getByRole('button')).toHaveClass('btn')

    rerender(<Button variant="secondary">확인</Button>)
    expect(screen.getByRole('button')).toHaveClass('btn')
  })
})

describe('Button — size CSS 클래스', () => {
  test('size=sm → btn--sm 클래스 적용', () => {
    render(<Button variant="primary" size="sm">작게</Button>)
    expect(screen.getByRole('button')).toHaveClass('btn--sm')
  })

  test('size=md → btn--md 클래스 적용', () => {
    render(<Button variant="primary" size="md">보통</Button>)
    expect(screen.getByRole('button')).toHaveClass('btn--md')
  })

  test('size=lg → btn--lg 클래스 적용', () => {
    render(<Button variant="primary" size="lg">크게</Button>)
    expect(screen.getByRole('button')).toHaveClass('btn--lg')
  })
})

describe('Button — 기본값', () => {
  test('variant 미지정 시 btn--primary 클래스 적용 (기본값 primary)', () => {
    render(<Button>기본</Button>)
    expect(screen.getByRole('button')).toHaveClass('btn--primary')
  })

  test('size 미지정 시 btn--md 클래스 적용 (기본값 md)', () => {
    render(<Button variant="primary">기본</Button>)
    expect(screen.getByRole('button')).toHaveClass('btn--md')
  })
})

describe('Button — onClick 핸들러', () => {
  test('클릭 시 onClick 호출', async () => {
    const onClick = jest.fn()
    render(<Button variant="primary" onClick={onClick}>클릭</Button>)

    await userEvent.click(screen.getByRole('button'))

    expect(onClick).toHaveBeenCalledTimes(1)
  })

  test('onClick 미지정 시 클릭해도 에러 없음', async () => {
    render(<Button variant="primary">클릭</Button>)
    await expect(userEvent.click(screen.getByRole('button'))).resolves.not.toThrow()
  })
})

describe('Button — isLoading 상태', () => {
  test('isLoading=true → 버튼 비활성화(disabled)', () => {
    render(<Button variant="primary" isLoading>저장</Button>)
    expect(screen.getByRole('button')).toBeDisabled()
  })

  test('isLoading=true → "처리중..." 텍스트 표시', () => {
    render(<Button variant="primary" isLoading>저장</Button>)
    expect(screen.getByRole('button')).toHaveTextContent('처리중...')
  })

  test('isLoading=true → 원래 children 텍스트 미표시', () => {
    render(<Button variant="primary" isLoading>저장</Button>)
    expect(screen.getByRole('button')).not.toHaveTextContent('저장')
  })

  test('isLoading=true → btn--loading 클래스 적용', () => {
    render(<Button variant="primary" isLoading>저장</Button>)
    expect(screen.getByRole('button')).toHaveClass('btn--loading')
  })

  test('isLoading=true일 때 클릭 무시 (onClick 미호출)', async () => {
    const onClick = jest.fn()
    render(<Button variant="primary" isLoading onClick={onClick}>저장</Button>)

    await userEvent.click(screen.getByRole('button'))

    expect(onClick).not.toHaveBeenCalled()
  })

  test('isLoading=false → 버튼 활성화 상태', () => {
    render(<Button variant="primary" isLoading={false}>저장</Button>)
    expect(screen.getByRole('button')).not.toBeDisabled()
  })
})

describe('Button — children 렌더링', () => {
  test('문자열 children 렌더링', () => {
    render(<Button variant="primary">확인</Button>)
    expect(screen.getByRole('button')).toHaveTextContent('확인')
  })

  test('ReactNode children 렌더링', () => {
    render(
      <Button variant="primary">
        <span data-testid="icon">★</span> 저장
      </Button>
    )
    expect(screen.getByTestId('icon')).toBeInTheDocument()
    expect(screen.getByRole('button')).toHaveTextContent('★ 저장')
  })
})

describe('Button — type 속성', () => {
  test('type=submit 전달 시 button type이 submit', () => {
    render(<Button variant="primary" type="submit">제출</Button>)
    expect(screen.getByRole('button')).toHaveAttribute('type', 'submit')
  })

  test('type 미지정 시 기본값 button', () => {
    render(<Button variant="primary">확인</Button>)
    expect(screen.getByRole('button')).toHaveAttribute('type', 'button')
  })
})
