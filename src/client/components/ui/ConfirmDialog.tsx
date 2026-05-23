'use client'

import Modal from './Modal'
import Button from './Button'

interface ConfirmDialogProps {
  isOpen: boolean
  message: string
  onConfirm: () => void
  onCancel: () => void
}

export default function ConfirmDialog({ isOpen, message, onConfirm, onCancel }: ConfirmDialogProps) {
  return (
    <Modal isOpen={isOpen} onClose={onCancel} role="alertdialog">
      <div className="modal__body">
        <p>{message}</p>
      </div>
      <div className="modal__footer">
        <Button variant="secondary" onClick={onCancel}>취소</Button>
        <Button variant="danger" onClick={onConfirm}>확인</Button>
      </div>
    </Modal>
  )
}
