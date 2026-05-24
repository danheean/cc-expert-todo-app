import { PRIORITY_LABELS } from '@/shared/constants'
import type { TicketPriority } from '@/shared/types'

const PRIORITY_CLASS: Record<TicketPriority, string> = {
  LOW: 'badge--low',
  MEDIUM: 'badge--medium',
  HIGH: 'badge--high',
}

export function PriorityBadge({ priority }: { priority: TicketPriority }) {
  return (
    <span
      className={`badge ${PRIORITY_CLASS[priority]}`}
      data-testid="priority-badge"
      data-priority={priority}
    >
      {PRIORITY_LABELS[priority]}
    </span>
  )
}

interface DueDateBadgeProps {
  dueDate: string | null
  isOverdue?: boolean
}

export function DueDateBadge({ dueDate, isOverdue = false }: DueDateBadgeProps) {
  if (!dueDate) return null

  const today = new Date().toISOString().split('T')[0]
  const isToday = dueDate === today

  const className = [
    'ticket-card__due',
    isOverdue && 'ticket-card__due--overdue',
    !isOverdue && isToday && 'ticket-card__due--today',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <span className={className} data-testid="due-date" data-today={isToday || undefined}>
      {isToday ? 'D-Day' : dueDate}
    </span>
  )
}
