'use client'

type ActiveFilter = 'all' | 'thisWeek' | 'overdue'

interface FilterBarProps {
  activeFilter: ActiveFilter
  onFilterChange: (filter: ActiveFilter) => void
  counts: { thisWeek: number; overdue: number }
}

export default function FilterBar({ activeFilter, onFilterChange, counts }: FilterBarProps) {
  function handleClick(filter: 'thisWeek' | 'overdue') {
    onFilterChange(activeFilter === filter ? 'all' : filter)
  }

  return (
    <div className="filter-bar">
      <button
        type="button"
        className={`filter-btn${activeFilter === 'thisWeek' ? ' filter-btn--active' : ''}`}
        onClick={() => handleClick('thisWeek')}
      >
        이번주 업무
        <span className="filter-btn__count">{counts.thisWeek}</span>
      </button>
      <button
        type="button"
        className={`filter-btn${activeFilter === 'overdue' ? ' filter-btn--active' : ''}`}
        onClick={() => handleClick('overdue')}
      >
        일정 초과
        <span className="filter-btn__count">{counts.overdue}</span>
      </button>
    </div>
  )
}
