// TC-COMP-Modal | 참조: docs/FRONTEND_TASKS.md §1-C
import { render, screen, fireEvent } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Modal from '@/client/components/ui/Modal'

describe('Modal', () => {
  test('isOpen=true → children 렌더링', () => {
    render(
      <Modal isOpen onClose={() => {}}>
        <p>모달 내용</p>
      </Modal>,
    )
    expect(screen.getByText('모달 내용')).toBeInTheDocument()
  })

  test('isOpen=false → 렌더링 안 됨', () => {
    render(
      <Modal isOpen={false} onClose={() => {}}>
        <p>모달 내용</p>
      </Modal>,
    )
    expect(screen.queryByText('모달 내용')).not.toBeInTheDocument()
  })

  test('ESC 키 → onClose 호출', async () => {
    const onClose = jest.fn()
    render(
      <Modal isOpen onClose={onClose}>
        <p>내용</p>
      </Modal>,
    )
    await userEvent.keyboard('{Escape}')
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  test('오버레이(배경) 클릭 → onClose 호출', () => {
    const onClose = jest.fn()
    render(
      <Modal isOpen onClose={onClose}>
        <p>내용</p>
      </Modal>,
    )
    fireEvent.click(screen.getByTestId('modal-backdrop'))
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  test('모달 컨텐츠 클릭 → onClose 미호출 (이벤트 버블링 차단)', () => {
    const onClose = jest.fn()
    render(
      <Modal isOpen onClose={onClose}>
        <p>내용</p>
      </Modal>,
    )
    fireEvent.click(screen.getByRole('dialog'))
    expect(onClose).not.toHaveBeenCalled()
  })

  test('모달 컨테이너에 role="dialog" 존재', () => {
    render(
      <Modal isOpen onClose={() => {}}>
        <p>내용</p>
      </Modal>,
    )
    expect(screen.getByRole('dialog')).toBeInTheDocument()
  })
})
