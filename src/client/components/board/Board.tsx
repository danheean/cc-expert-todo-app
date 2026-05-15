'use client'

import type { BoardData, Ticket } from '@/shared/types'
import Column from './Column'

interface BoardProps {
  boardData: BoardData
  onTicketClick?: (ticket: Ticket) => void
}

export default function Board({ boardData, onTicketClick }: BoardProps) {
  return (
    <div className="flex h-full">
      <aside className="w-64 shrink-0 border-r p-4">
        <Column title="Backlog" tickets={boardData.BACKLOG} onTicketClick={onTicketClick} />
      </aside>
      <main className="flex flex-1 gap-4 p-4">
        <Column title="TODO" tickets={boardData.TODO} onTicketClick={onTicketClick} />
        <Column title="In Progress" tickets={boardData.IN_PROGRESS} onTicketClick={onTicketClick} />
        <Column title="Done" tickets={boardData.DONE} onTicketClick={onTicketClick} />
      </main>
    </div>
  )
}
