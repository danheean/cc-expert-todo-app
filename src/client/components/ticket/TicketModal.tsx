'use client'

import { useState } from 'react'
import Modal from '@/client/components/ui/Modal'
import ConfirmDialog from '@/client/components/ui/ConfirmDialog'
import Button from '@/client/components/ui/Button'
import TicketDetailView from './TicketDetailView'
import TicketForm from './TicketForm'
import type { Ticket } from '@/shared/types'
import type { UpdateTicketInput } from '@/shared/validations/ticket'

interface TicketModalProps {
  ticket: Ticket
  isOpen: boolean
  onClose: () => void
  onUpdate: (id: number, data: UpdateTicketInput) => void
  onDelete: (id: number) => void
  onDuplicate?: (id: number) => void
}

export default function TicketModal({
  ticket,
  isOpen,
  onClose,
  onUpdate,
  onDelete,
  onDuplicate,
}: TicketModalProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [isConfirmOpen, setIsConfirmOpen] = useState(false)

  function handleUpdate(data: UpdateTicketInput) {
    onUpdate(ticket.id, data)
    setIsEditing(false)
  }

  function handleDeleteConfirm() {
    onDelete(ticket.id)
    setIsConfirmOpen(false)
  }

  return (
    <>
      <Modal isOpen={isOpen} onClose={onClose} labelledBy="ticket-modal-title">
        <div className="modal__header">
          <h2 id="ticket-modal-title" className="modal__title">{ticket.title}</h2>
          <div className="modal__header-actions">
            {!isEditing && (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setIsEditing(true)}
              >
                편집
              </Button>
            )}
            {!isEditing && onDuplicate && (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => onDuplicate(ticket.id)}
              >
                복제
              </Button>
            )}
            <Button
              variant="danger"
              size="sm"
              onClick={() => setIsConfirmOpen(true)}
            >
              삭제
            </Button>
          </div>
        </div>

        <div className="modal__body">
          <TicketDetailView ticket={ticket} />

          {isEditing ? (
            <TicketForm
              mode="edit"
              initialData={ticket}
              onSubmit={handleUpdate as (data: Parameters<typeof handleUpdate>[0]) => void}
              onCancel={() => setIsEditing(false)}
            />
          ) : null}
        </div>
      </Modal>

      <ConfirmDialog
        isOpen={isConfirmOpen}
        message="정말 삭제하시겠습니까?"
        onConfirm={handleDeleteConfirm}
        onCancel={() => setIsConfirmOpen(false)}
      />
    </>
  )
}
