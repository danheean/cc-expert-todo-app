import type { Ticket } from '@/shared/types'
import TicketCard from './TicketCard'

interface ColumnProps {
  title: string
  tickets: Ticket[]
  onTicketClick?: (ticket: Ticket) => void
}

export default function Column({ title, tickets, onTicketClick }: ColumnProps) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between font-semibold">
        <span>{title}</span>
        <span className="rounded-full bg-gray-200 px-2 text-sm">{tickets.length}</span>
      </div>
      {tickets.length === 0 ? (
        <p className="text-sm text-gray-400">이 칼럼에 티켓이 없습니다</p>
      ) : (
        tickets.map((t) => (
          <TicketCard key={t.id} ticket={t} onClick={() => onTicketClick?.(t)} />
        ))
      )}
    </div>
  )
}
