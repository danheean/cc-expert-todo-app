'use client'

import { useMemo } from 'react'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import type { Ticket } from '@/shared/types'
import { PriorityBadge, DueDateBadge } from '@/client/components/ui/Badge'

interface TicketCardProps {
  ticket: Ticket
  onClick?: () => void
}

export default function TicketCard({ ticket, onClick }: TicketCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: ticket.id })

  const style = useMemo(
    () => ({ transform: CSS.Transform.toString(transform), transition }),
    [transform, transition],
  )

  const className = [
    'ticket-card',
    isDragging && 'ticket-card--ghost',
    ticket.status === 'DONE' && 'ticket-card--done',
  ]
    .filter(Boolean)
    .join(' ')

  const ariaLabel = ticket.description
    ? `티켓: ${ticket.title} — ${ticket.description}`
    : `티켓: ${ticket.title}`

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      onClick?.()
    }
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={className}
      role="button"
      aria-label={ariaLabel}
      tabIndex={0}
      data-overdue={ticket.isOverdue ? 'true' : undefined}
      onClick={onClick}
      onKeyDown={handleKeyDown}
      suppressHydrationWarning
    >
      <p className="ticket-card__title">{ticket.title}</p>
      {ticket.description && (
        <p className="ticket-card__description">{ticket.description}</p>
      )}
      <div className="ticket-card__meta">
        <PriorityBadge priority={ticket.priority} />
        <DueDateBadge dueDate={ticket.dueDate} isOverdue={ticket.isOverdue} />
      </div>
    </div>
  )
}
