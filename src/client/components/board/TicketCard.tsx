'use client'

import { useMemo, useCallback, memo, useState, useRef } from 'react'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import type { Ticket } from '@/shared/types'
import { PriorityBadge, DueDateBadge } from '@/client/components/ui/Badge'

interface TicketCardProps {
  ticket: Ticket
  onTicketClick?: (ticket: Ticket) => void
  onTitleUpdate?: (id: number, title: string) => Promise<void>
}

const TicketCard = memo(function TicketCard({ ticket, onTicketClick, onTitleUpdate }: TicketCardProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [editTitle, setEditTitle] = useState(ticket.title)
  const inputRef = useRef<HTMLInputElement>(null)

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: ticket.id, disabled: isEditing })

  const style = useMemo(
    () => ({ transform: CSS.Transform.toString(transform), transition }),
    [transform, transition],
  )

  const className = [
    'ticket-card',
    isDragging && 'ticket-card--ghost',
    ticket.status === 'DONE' && 'ticket-card--done',
    isEditing && 'ticket-card--editing',
  ]
    .filter(Boolean)
    .join(' ')

  const ariaLabel = ticket.description
    ? `티켓: ${ticket.title} — ${ticket.description}`
    : `티켓: ${ticket.title}`

  const handleClick = useCallback((e: React.MouseEvent) => {
    if (isEditing) return
    onTicketClick?.(ticket)
  }, [onTicketClick, ticket, isEditing])

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (isEditing) return
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      onTicketClick?.(ticket)
    }
  }, [onTicketClick, ticket, isEditing])

  function handleEditClick(e: React.MouseEvent) {
    e.stopPropagation()
    setEditTitle(ticket.title)
    setIsEditing(true)
    setTimeout(() => inputRef.current?.select(), 0)
  }

  async function commitEdit() {
    const trimmed = editTitle.trim()
    if (trimmed && trimmed !== ticket.title) {
      await onTitleUpdate?.(ticket.id, trimmed)
    }
    setIsEditing(false)
  }

  function handleInputKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') {
      e.preventDefault()
      void commitEdit()
    } else if (e.key === 'Escape') {
      setEditTitle(ticket.title)
      setIsEditing(false)
    }
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...(isEditing ? {} : attributes)}
      {...(isEditing ? {} : listeners)}
      className={className}
      role={isEditing ? undefined : 'button'}
      aria-label={isEditing ? undefined : ariaLabel}
      tabIndex={isEditing ? -1 : 0}
      data-overdue={ticket.isOverdue ? 'true' : undefined}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      suppressHydrationWarning
    >
      <div className="ticket-card__title-row">
        {isEditing ? (
          <input
            ref={inputRef}
            className="ticket-card__title-input"
            value={editTitle}
            onChange={e => setEditTitle(e.target.value)}
            onBlur={() => void commitEdit()}
            onKeyDown={handleInputKeyDown}
            onClick={e => e.stopPropagation()}
            maxLength={200}
            aria-label="제목 편집"
          />
        ) : (
          <>
            <p className="ticket-card__title">{ticket.title}</p>
            {onTitleUpdate && (
              <button
                type="button"
                className="ticket-card__edit-btn"
                aria-label="제목 편집"
                onClick={handleEditClick}
                tabIndex={-1}
              >
                ✎
              </button>
            )}
          </>
        )}
      </div>

      {ticket.description && (
        <p className="ticket-card__description">{ticket.description}</p>
      )}
      <div className="ticket-card__meta">
        <PriorityBadge priority={ticket.priority} />
        <DueDateBadge dueDate={ticket.dueDate} isOverdue={ticket.isOverdue} />
      </div>
    </div>
  )
})

export default TicketCard
