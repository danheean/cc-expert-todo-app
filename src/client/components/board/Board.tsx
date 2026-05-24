'use client'

import {
  DndContext,
  DragOverlay,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core'
import type { BoardData, Ticket } from '@/shared/types'
import type { ReactNode } from 'react'
import Column from './Column'
import TicketCard from './TicketCard'

interface BoardProps {
  board: BoardData
  onTicketClick: (ticket: Ticket) => void
  onDragEnd: (event: DragEndEvent) => void
  onDragStart?: (event: DragStartEvent) => void
  activeTicket: Ticket | null
  filterBar?: ReactNode
  calendar?: ReactNode
  onTitleUpdate?: (id: number, title: string) => Promise<void>
}

const POINTER_SENSOR_OPTIONS = { activationConstraint: { distance: 5 } }

export default function Board({
  board,
  onTicketClick,
  onDragEnd,
  onDragStart,
  activeTicket,
  filterBar,
  calendar,
  onTitleUpdate,
}: BoardProps) {
  const sensors = useSensors(
    useSensor(PointerSensor, POINTER_SENSOR_OPTIONS),
  )

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragStart={onDragStart} onDragEnd={onDragEnd}>
      <div className="board-body">
        {/* Backlog 사이드바 */}
        <div className="board-sidebar" data-testid="board-sidebar">
          <div className="board-sidebar__column">
            <Column
              status="BACKLOG"
              tickets={board.BACKLOG}
              onTicketClick={onTicketClick}
              onTitleUpdate={onTitleUpdate}
            />
          </div>
          {calendar && (
            <div className="board-sidebar__calendar">
              {calendar}
            </div>
          )}
        </div>

        {/* 메인: 필터 + 3컬럼 */}
        <div className="board-main" data-testid="board-main">
          {filterBar}
          <div className="board-columns">
            <Column status="TODO" tickets={board.TODO} onTicketClick={onTicketClick} onTitleUpdate={onTitleUpdate} />
            <Column status="IN_PROGRESS" tickets={board.IN_PROGRESS} onTicketClick={onTicketClick} onTitleUpdate={onTitleUpdate} />
            <Column status="DONE" tickets={board.DONE} onTicketClick={onTicketClick} />
          </div>
        </div>
      </div>

      <DragOverlay>
        {activeTicket ? <TicketCard ticket={activeTicket} /> : null}
      </DragOverlay>
    </DndContext>
  )
}
