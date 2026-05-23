'use client'

import { COLUMN_LABELS } from '@/shared/constants'
import type { Ticket } from '@/shared/types'

interface TicketDetailViewProps {
  ticket: Ticket
}

function formatDate(iso: string | null): string {
  if (!iso) return '-'
  return new Date(iso).toLocaleDateString('ko-KR', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  })
}

export default function TicketDetailView({ ticket }: TicketDetailViewProps) {
  return (
    <div className="ticket-detail">
      <div className="detail-row">
        <span className="detail-row__label">상태</span>
        <span className="detail-row__value">{COLUMN_LABELS[ticket.status]}</span>
      </div>
      <div className="detail-row">
        <span className="detail-row__label">시작일</span>
        <span
          data-testid="detail-startedAt"
          className={`detail-row__value${!ticket.startedAt ? ' detail-row__value--empty' : ''}`}
        >
          {formatDate(ticket.startedAt)}
        </span>
      </div>
      <div className="detail-row">
        <span className="detail-row__label">종료일</span>
        <span
          data-testid="detail-completedAt"
          className={`detail-row__value${!ticket.completedAt ? ' detail-row__value--empty' : ''}`}
        >
          {formatDate(ticket.completedAt)}
        </span>
      </div>
      <div className="detail-row">
        <span className="detail-row__label">생성일</span>
        <span
          data-testid="detail-createdAt"
          className="detail-row__value"
        >
          {formatDate(ticket.createdAt)}
        </span>
      </div>
    </div>
  )
}
