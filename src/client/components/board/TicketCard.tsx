import type { Ticket } from '@/shared/types'

interface TicketCardProps {
  ticket: Ticket
  onClick?: () => void
}

export default function TicketCard({ ticket, onClick }: TicketCardProps) {
  const priorityClass = {
    LOW: 'bg-gray-200 text-gray-700',
    MEDIUM: 'bg-blue-200 text-blue-700',
    HIGH: 'bg-red-200 text-red-700',
  }[ticket.priority]

  return (
    <div
      role="button"
      onClick={onClick}
      className={`rounded border p-3 cursor-pointer ${ticket.isOverdue ? 'border-red-500' : 'border-gray-200'}`}
    >
      <p className="truncate font-medium">{ticket.title}</p>
      <span className={`inline-block rounded px-2 py-0.5 text-xs ${priorityClass}`}>
        {ticket.priority}
      </span>
      {ticket.dueDate && (
        <p className="text-xs text-gray-500 mt-1">{ticket.dueDate}</p>
      )}
      {ticket.isOverdue && (
        <span aria-label="overdue" className="text-red-500 text-xs">기한 초과</span>
      )}
    </div>
  )
}
