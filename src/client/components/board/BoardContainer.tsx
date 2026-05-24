'use client'

import { useState, useMemo, useCallback } from 'react'
import type { DragEndEvent } from '@dnd-kit/core'
import type { BoardData, Ticket, TicketPriority } from '@/shared/types'
import type { CreateTicketInput, UpdateTicketInput } from '@/shared/validations/ticket'
// TicketForm onSubmit은 create/edit 모두 가능한 유니온 — 생성 컨텍스트에서는 CreateTicketInput만 온다
type TicketFormSubmitData = CreateTicketInput | UpdateTicketInput
import { POSITION_GAP } from '@/shared/constants'
import { useTickets } from '@/client/hooks/useTickets'
import { applySearch } from '@/client/utils/boardSearch'
import Board from './Board'
import BoardHeader from './BoardHeader'
import FilterBar from './FilterBar'
import type { ActiveFilter, PriorityFilter } from './FilterBar'
import BacklogCalendar from './BacklogCalendar'
import Modal from '@/client/components/ui/Modal'
import Button from '@/client/components/ui/Button'
import dynamic from 'next/dynamic'

const TicketForm = dynamic(() => import('@/client/components/ticket/TicketForm'))
const TicketModal = dynamic(() => import('@/client/components/ticket/TicketModal'))

interface BoardContainerProps {
  initialData: BoardData
}

// ──────────────────────────────────────────────
// 필터 유틸
// ──────────────────────────────────────────────
function getMonday(d: Date): Date {
  const day = d.getDay()
  const diff = day === 0 ? -6 : 1 - day
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + diff)
}

function toDateStr(d: Date): string {
  return d.toISOString().split('T')[0]
}

function isThisWeek(ticket: Ticket): boolean {
  if (!ticket.dueDate) return false
  if (ticket.status === 'BACKLOG' || ticket.status === 'DONE') return false
  const today = new Date()
  const monday = getMonday(today)
  const sunday = new Date(monday)
  sunday.setDate(monday.getDate() + 6)
  return ticket.dueDate >= toDateStr(monday) && ticket.dueDate <= toDateStr(sunday)
}

function applyFilter(board: BoardData, filter: ActiveFilter): BoardData {
  if (filter === 'all') return board
  if (filter === 'thisWeek') {
    return {
      ...board,
      TODO: board.TODO.filter(isThisWeek),
      IN_PROGRESS: board.IN_PROGRESS.filter(isThisWeek),
    }
  }
  return {
    ...board,
    TODO: board.TODO.filter(t => t.isOverdue),
    IN_PROGRESS: board.IN_PROGRESS.filter(t => t.isOverdue),
    DONE: board.DONE.filter(t => t.isOverdue),
  }
}

function applyPriorityFilter(board: BoardData, priority: PriorityFilter): BoardData {
  if (priority === 'all') return board
  const keep = (t: Ticket) => t.priority === priority
  return {
    BACKLOG: board.BACKLOG.filter(keep),
    TODO: board.TODO.filter(keep),
    IN_PROGRESS: board.IN_PROGRESS.filter(keep),
    DONE: board.DONE.filter(keep),
  }
}

// ──────────────────────────────────────────────
// Position 계산 (중간값 알고리즘)
// ──────────────────────────────────────────────
function calcPosition(
  board: BoardData,
  status: keyof BoardData,
  overId: number | null,
  activeId: number,
): number {
  const col = board[status].filter(t => t.id !== activeId)

  if (col.length === 0) return 0

  if (overId === null) {
    return (col[col.length - 1]?.position ?? 0) + POSITION_GAP
  }

  const overIndex = col.findIndex(t => t.id === overId)
  if (overIndex === -1) return (col[col.length - 1]?.position ?? 0) + POSITION_GAP

  if (overIndex === 0) {
    return (col[0].position) - POSITION_GAP
  }

  const prev = col[overIndex - 1].position
  const next = col[overIndex].position
  const mid = Math.floor((prev + next) / 2)

  // 간격이 1 이하면 균등 재배치는 서버가 처리 — 근사값 반환
  return mid === prev ? prev - 1 : mid
}

// ──────────────────────────────────────────────
// Component
// ──────────────────────────────────────────────
export default function BoardContainer({ initialData }: BoardContainerProps) {
  const { board, isLoading, error, create, update, remove, reorder, complete, duplicate } =
    useTickets(initialData)

  const [activeTicket, setActiveTicket] = useState<Ticket | null>(null)
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null)
  const [isCreating, setIsCreating] = useState(false)
  const [activeFilter, setActiveFilter] = useState<ActiveFilter>('all')
  const [priorityFilter, setPriorityFilter] = useState<PriorityFilter>('all')
  const [searchQuery, setSearchQuery] = useState('')

  const filteredBoard = useMemo(() => {
    const byTime = applyFilter(board, activeFilter)
    return applyPriorityFilter(byTime, priorityFilter)
  }, [board, activeFilter, priorityFilter])

  const visibleBoard = useMemo(() => applySearch(filteredBoard, searchQuery), [filteredBoard, searchQuery])

  const filterCounts = useMemo(() => ({
    thisWeek: [...board.TODO, ...board.IN_PROGRESS].filter(isThisWeek).length,
    overdue: [...board.TODO, ...board.IN_PROGRESS, ...board.DONE].filter(t => t.isOverdue).length,
  }), [board])

  // ── DnD ──────────────────────────────────────
  function handleDragStart(event: { active: { id: number | string } }) {
    const id = Number(event.active.id)
    const ticket = [
      ...board.BACKLOG, ...board.TODO, ...board.IN_PROGRESS, ...board.DONE,
    ].find(t => t.id === id)
    setActiveTicket(ticket ?? null)
  }

  function handleDragEnd(event: DragEndEvent) {
    setActiveTicket(null)

    const { active, over } = event
    if (!over) return

    const activeId = Number(active.id)
    const overId = Number(over.id)

    // over.id가 칼럼 status 문자열이면 칼럼 자체에 드롭
    const STATUSES = ['BACKLOG', 'TODO', 'IN_PROGRESS', 'DONE'] as const
    type ColStatus = typeof STATUSES[number]

    const targetStatus: ColStatus | null = STATUSES.includes(over.id as ColStatus)
      ? (over.id as ColStatus)
      : getTicketStatus(board, overId)

    if (!targetStatus) return
    if (activeId === overId) return

    const ticketOverId = STATUSES.includes(over.id as ColStatus) ? null : overId

    if (targetStatus === 'DONE') {
      void complete(activeId)
    } else {
      const position = calcPosition(board, targetStatus, ticketOverId, activeId)
      void reorder(activeId, targetStatus, position)
    }
  }

  // ── CRUD ─────────────────────────────────────
  async function handleCreate(data: TicketFormSubmitData) {
    await create(data as CreateTicketInput)
    setIsCreating(false)
  }

  async function handleUpdate(id: number, data: UpdateTicketInput) {
    await update(id, data)
    setSelectedTicket(null)
  }

  async function handleDelete(id: number) {
    await remove(id)
    setSelectedTicket(null)
  }

  async function handleDuplicate(id: number) {
    await duplicate(id)
    setSelectedTicket(null)
  }

  const handleTitleUpdate = useCallback(
    async (id: number, title: string) => {
      await update(id, { title })
    },
    [update],
  )

  return (
    <div className="board-root">
      <BoardHeader
        onCreateClick={() => setIsCreating(true)}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />

      <Board
        board={visibleBoard}
        onTicketClick={setSelectedTicket}
        onDragEnd={handleDragEnd}
        onDragStart={handleDragStart}
        activeTicket={activeTicket}
        onTitleUpdate={handleTitleUpdate}
        calendar={<BacklogCalendar />}
        filterBar={
          <FilterBar
            activeFilter={activeFilter}
            onFilterChange={setActiveFilter}
            priorityFilter={priorityFilter}
            onPriorityFilterChange={p => setPriorityFilter(p as TicketPriority | 'all')}
            counts={filterCounts}
          />
        }
      />

      {error && (
        <div role="alert" className="board-error">
          {error}
        </div>
      )}

      {/* 생성 모달 */}
      <Modal isOpen={isCreating} onClose={() => setIsCreating(false)}>
        <div className="modal__header">
          <span style={{ fontWeight: 700, fontSize: 14 }}>새 업무 만들기</span>
          <Button variant="ghost" size="sm" onClick={() => setIsCreating(false)}>✕</Button>
        </div>
        <div className="modal__body">
          <TicketForm
            mode="create"
            onSubmit={handleCreate}
            onCancel={() => setIsCreating(false)}
            isLoading={isLoading}
          />
        </div>
      </Modal>

      {/* 상세/수정 모달 */}
      {selectedTicket && (
        <TicketModal
          ticket={selectedTicket}
          isOpen
          onClose={() => setSelectedTicket(null)}
          onUpdate={handleUpdate}
          onDelete={handleDelete}
          onDuplicate={handleDuplicate}
        />
      )}
    </div>
  )
}

function getTicketStatus(board: BoardData, ticketId: number): keyof BoardData | null {
  for (const [status, tickets] of Object.entries(board)) {
    if (tickets.some((t: Ticket) => t.id === ticketId)) {
      return status as keyof BoardData
    }
  }
  return null
}
