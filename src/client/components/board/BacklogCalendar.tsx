'use client'

import { memo } from 'react'
import type { Ticket } from '@/shared/types'
import { useTicketHistory } from '@/client/hooks/useTicketHistory'

const KO_DAYS = ['일', '월', '화', '수', '목', '금', '토']

function buildCalendarWeeks(year: number, month: number): (number | null)[][] {
  const firstDay = new Date(year, month, 1).getDay()
  const daysInMonth = new Date(year, month + 1, 0).getDate()

  const cells: (number | null)[] = Array(firstDay).fill(null)
  for (let d = 1; d <= daysInMonth; d++) cells.push(d)

  const weeks: (number | null)[][] = []
  for (let i = 0; i < cells.length; i += 7) {
    const week = cells.slice(i, i + 7)
    while (week.length < 7) week.push(null)
    weeks.push(week)
  }
  return weeks
}

function toDateStr(year: number, month: number, day: number): string {
  return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
}

interface DayTicketsProps {
  tickets: Ticket[]
}

function DayTicketList({ tickets }: DayTicketsProps) {
  if (tickets.length === 0) return null
  return (
    <ul className="calendar-day-panel__list">
      {tickets.map(t => (
        <li key={t.id} className="calendar-day-panel__item">
          <span className="calendar-day-panel__bullet" />
          <span className="calendar-day-panel__title">{t.title}</span>
        </li>
      ))}
    </ul>
  )
}

export default memo(function BacklogCalendar() {
  const {
    currentMonth,
    dotMap,
    selectedDate,
    setSelectedDate,
    selectedTickets,
    isLoading,
    goToPrevMonth,
    goToNextMonth,
    goToToday,
  } = useTicketHistory()

  const year = currentMonth.getFullYear()
  const month = currentMonth.getMonth()
  const today = new Date().toISOString().split('T')[0]
  const weeks = buildCalendarWeeks(year, month)

  const monthLabel = `${year}년 ${month + 1}월`

  return (
    <section className="backlog-calendar" aria-label="완료 히스토리 캘린더">
      <div className="backlog-calendar__header">
        <span className="backlog-calendar__month">{monthLabel}</span>
        <div className="backlog-calendar__nav">
          <button
            type="button"
            className="backlog-calendar__nav-btn"
            onClick={goToPrevMonth}
            aria-label="이전 달"
          >
            ‹
          </button>
          <button
            type="button"
            className="backlog-calendar__today-btn"
            onClick={goToToday}
          >
            Today
          </button>
          <button
            type="button"
            className="backlog-calendar__nav-btn"
            onClick={goToNextMonth}
            aria-label="다음 달"
          >
            ›
          </button>
        </div>
      </div>

      <table className="backlog-calendar__grid" role="grid" aria-label={monthLabel}>
        <thead>
          <tr>
            {KO_DAYS.map(d => (
              <th key={d} scope="col" className="backlog-calendar__day-label">
                {d}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {weeks.map((week, wi) => (
            <tr key={wi}>
              {week.map((day, di) => {
                if (!day) return <td key={di} className="backlog-calendar__cell backlog-calendar__cell--empty" />
                const dateStr = toDateStr(year, month, day)
                const hasDot = dotMap.has(dateStr)
                const isToday = dateStr === today
                const isSelected = dateStr === selectedDate

                const cellClass = [
                  'backlog-calendar__cell',
                  isToday && 'backlog-calendar__cell--today',
                  isSelected && 'backlog-calendar__cell--selected',
                  hasDot && 'backlog-calendar__cell--has-dot',
                ].filter(Boolean).join(' ')

                return (
                  <td key={di} className={cellClass}>
                    <button
                      type="button"
                      className="backlog-calendar__day-btn"
                      onClick={() => setSelectedDate(isSelected ? null : dateStr)}
                      aria-label={`${dateStr}${hasDot ? ` (완료 ${dotMap.get(dateStr)!.length}건)` : ''}`}
                      aria-pressed={isSelected}
                    >
                      {day}
                      {hasDot && <span className="backlog-calendar__dot" aria-hidden="true" />}
                    </button>
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>

      {isLoading && <p className="backlog-calendar__loading">로딩 중...</p>}

      {selectedDate && (
        <div className="calendar-day-panel">
          <p className="calendar-day-panel__header">
            {selectedDate} 완료 ({selectedTickets.length}건)
          </p>
          {selectedTickets.length === 0
            ? <p className="calendar-day-panel__empty">완료된 티켓이 없습니다</p>
            : <DayTicketList tickets={selectedTickets} />
          }
        </div>
      )}
    </section>
  )
})
