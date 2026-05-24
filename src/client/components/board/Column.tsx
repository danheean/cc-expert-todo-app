'use client'

import { useDroppable } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import type { Ticket, TicketStatus } from '@/shared/types'
import ColumnHeader from './ColumnHeader'
import TicketCard from './TicketCard'

interface ColumnProps {
  status: TicketStatus
  tickets: Ticket[]
  onTicketClick: (ticket: Ticket) => void
}

export default function Column({ status, tickets, onTicketClick }: ColumnProps) {
  const { setNodeRef, isOver } = useDroppable({ id: status })

  const className = ['column', isOver && 'column--drag-over']
    .filter(Boolean)
    .join(' ')

  return (
    <div ref={setNodeRef} className={className} data-status={status} data-testid={`column-${status}`}>
      <ColumnHeader status={status} count={tickets.length} />
      <div className="column__body">
        <SortableContext items={tickets.map(t => t.id)} strategy={verticalListSortingStrategy}>
          {tickets.length === 0 ? (
            <p className="column__empty">이 칼럼에 티켓이 없습니다</p>
          ) : (
            tickets.map(ticket => (
              <TicketCard
                key={ticket.id}
                ticket={ticket}
                onClick={() => onTicketClick(ticket)}
              />
            ))
          )}
        </SortableContext>
      </div>
    </div>
  )
}
