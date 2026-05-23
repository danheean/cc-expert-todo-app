import { COLUMN_LABELS } from '@/shared/constants'
import type { TicketStatus } from '@/shared/types'

const STATUS_COLORS: Record<TicketStatus, string> = {
  BACKLOG: 'var(--color-status-backlog)',
  TODO: 'var(--color-status-todo)',
  IN_PROGRESS: 'var(--color-status-in-progress)',
  DONE: 'var(--color-status-done)',
}

interface ColumnHeaderProps {
  status: TicketStatus
  count: number
}

export default function ColumnHeader({ status, count }: ColumnHeaderProps) {
  return (
    <div className="column__header">
      <div className="column__title">
        <span
          className="column__status-dot"
          style={{ background: STATUS_COLORS[status] }}
          aria-hidden="true"
        />
        <span>{COLUMN_LABELS[status]}</span>
      </div>
      <span className="column__count">{count}</span>
    </div>
  )
}
