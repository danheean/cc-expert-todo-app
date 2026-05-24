'use client'

import type { TicketPriority } from '@/shared/types'
import { PRIORITY_LABELS } from '@/shared/constants'

export type ActiveFilter = 'all' | 'thisWeek' | 'overdue'
export type PriorityFilter = TicketPriority | 'all'

interface FilterBarProps {
  activeFilter: ActiveFilter
  onFilterChange: (filter: ActiveFilter) => void
  priorityFilter: PriorityFilter
  onPriorityFilterChange: (priority: PriorityFilter) => void
  counts: { thisWeek: number; overdue: number }
}

const PRIORITY_FILTERS: TicketPriority[] = ['HIGH', 'MEDIUM', 'LOW']

export default function FilterBar({
  activeFilter,
  onFilterChange,
  priorityFilter,
  onPriorityFilterChange,
  counts,
}: FilterBarProps) {
  function handleTimeClick(filter: 'thisWeek' | 'overdue') {
    onFilterChange(activeFilter === filter ? 'all' : filter)
  }

  function handlePriorityClick(priority: TicketPriority) {
    onPriorityFilterChange(priorityFilter === priority ? 'all' : priority)
  }

  return (
    <div className="filter-bar">
      <div className="filter-bar__row">
        <button
          type="button"
          className={`filter-btn${activeFilter === 'thisWeek' ? ' filter-btn--active' : ''}`}
          onClick={() => handleTimeClick('thisWeek')}
        >
          이번주 업무
          <span className="filter-btn__count">{counts.thisWeek}</span>
        </button>
        <button
          type="button"
          className={`filter-btn${activeFilter === 'overdue' ? ' filter-btn--active' : ''}`}
          onClick={() => handleTimeClick('overdue')}
        >
          일정 초과
          <span className="filter-btn__count">{counts.overdue}</span>
        </button>
      </div>

      <div className="filter-bar__row">
        {PRIORITY_FILTERS.map(p => (
          <button
            key={p}
            type="button"
            className={`filter-btn filter-btn--priority filter-btn--priority-${p.toLowerCase()}${priorityFilter === p ? ' filter-btn--active' : ''}`}
            onClick={() => handlePriorityClick(p)}
          >
            {PRIORITY_LABELS[p]}
          </button>
        ))}
      </div>
    </div>
  )
}
