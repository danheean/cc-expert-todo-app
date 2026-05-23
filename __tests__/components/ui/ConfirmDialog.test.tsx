// TC-COMP-ConfirmDialog | 참조: docs/FRONTEND_TASKS.md §1-D
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import ConfirmDialog from '@/client/components/ui/ConfirmDialog'

describe('ConfirmDialog', () => {
  const MESSAGE = '정말 삭제하시겠습니까?'

  test('isOpen=true → 메시지 + 확인/취소 버튼 렌더링', () => {
    render(
      <ConfirmDialog
        isOpen
        message={MESSAGE}
        onConfirm={jest.fn()}
        onCancel={jest.fn()}
      />,
    )
    expect(screen.getByText(MESSAGE)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '확인' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '취소' })).toBeInTheDocument()
  })

  test('isOpen=false → 렌더링 안 됨', () => {
    render(
      <ConfirmDialog
        isOpen={false}
        message={MESSAGE}
        onConfirm={jest.fn()}
        onCancel={jest.fn()}
      />,
    )
    expect(screen.queryByText(MESSAGE)).not.toBeInTheDocument()
  })

  test('확인 버튼 클릭 → onConfirm 호출, onCancel 미호출', async () => {
    const onConfirm = jest.fn()
    const onCancel = jest.fn()
    render(
      <ConfirmDialog isOpen message={MESSAGE} onConfirm={onConfirm} onCancel={onCancel} />,
    )
    await userEvent.click(screen.getByRole('button', { name: '확인' }))
    expect(onConfirm).toHaveBeenCalledTimes(1)
    expect(onCancel).not.toHaveBeenCalled()
  })

  test('취소 버튼 클릭 → onCancel 호출, onConfirm 미호출', async () => {
    const onConfirm = jest.fn()
    const onCancel = jest.fn()
    render(
      <ConfirmDialog isOpen message={MESSAGE} onConfirm={onConfirm} onCancel={onCancel} />,
    )
    await userEvent.click(screen.getByRole('button', { name: '취소' }))
    expect(onCancel).toHaveBeenCalledTimes(1)
    expect(onConfirm).not.toHaveBeenCalled()
  })

  test('확인 버튼에 btn--danger 클래스 적용', () => {
    render(
      <ConfirmDialog isOpen message={MESSAGE} onConfirm={jest.fn()} onCancel={jest.fn()} />,
    )
    expect(screen.getByRole('button', { name: '확인' })).toHaveClass('btn--danger')
  })
})
