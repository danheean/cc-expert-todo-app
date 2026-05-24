'use client'

import { useState, useCallback, useRef } from 'react'
import { getBoard, createTicket, updateTicket, removeTicket, reorderTicket, completeTicket, duplicateTicket } from '@/client/api/ticketApi'
import type { BoardData, Ticket } from '@/shared/types'
import type { CreateTicketInput, UpdateTicketInput } from '@/shared/validations/ticket'

export type ReorderableStatus = 'BACKLOG' | 'TODO' | 'IN_PROGRESS'

export function useTickets(initialData: BoardData) {
  const [board, setBoard] = useState<BoardData>(initialData)
  const boardRef = useRef(board)
  boardRef.current = board

  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function refreshBoard() {
    const fresh = await getBoard()
    setBoard(fresh)
  }

  async function run(fn: () => Promise<void>) {
    setIsLoading(true)
    setError(null)
    try {
      await fn()
    } catch (err) {
      setError(err instanceof Error ? err.message : '오류가 발생했습니다')
    } finally {
      setIsLoading(false)
    }
  }

  const create = useCallback(
    (data: CreateTicketInput) =>
      run(async () => {
        await createTicket(data)
        await refreshBoard()
      }),
    []
  )

  const update = useCallback(
    (id: number, data: UpdateTicketInput) =>
      run(async () => {
        await updateTicket(id, data)
        await refreshBoard()
      }),
    []
  )

  const remove = useCallback(
    (id: number) =>
      run(async () => {
        await removeTicket(id)
        await refreshBoard()
      }),
    []
  )

  // 낙관적 업데이트: 백업 → UI 즉시 반영 → API 호출 → 실패 시 롤백
  const reorder = useCallback(
    (ticketId: number, status: ReorderableStatus, position: number) =>
      run(async () => {
        const backup = boardRef.current
        setBoard(prev => applyReorder(prev, ticketId, status, position))
        try {
          await reorderTicket({ ticketId, status, position })
          await refreshBoard()
        } catch (err) {
          setBoard(backup)
          throw err
        }
      }),
    []
  )

  // 낙관적 업데이트: 백업 → UI 즉시 반영 → API 호출 → 실패 시 롤백
  const complete = useCallback(
    (id: number) =>
      run(async () => {
        const backup = boardRef.current
        setBoard(prev => applyComplete(prev, id))
        try {
          await completeTicket(id)
          await refreshBoard()
        } catch (err) {
          setBoard(backup)
          throw err
        }
      }),
    []
  )

  const duplicate = useCallback(
    (id: number) =>
      run(async () => {
        await duplicateTicket(id)
        await refreshBoard()
      }),
    []
  )

  return { board, setBoard, isLoading, error, create, update, remove, reorder, complete, duplicate }
}

// ──────────────────────────────────────────────
// 낙관적 업데이트 헬퍼
// ──────────────────────────────────────────────

function applyReorder(
  board: BoardData,
  ticketId: number,
  status: ReorderableStatus,
  position: number,
): BoardData {
  const ticket = findTicket(board, ticketId)
  if (!ticket) return board

  const updated: Ticket = { ...ticket, status, position }

  const next: BoardData = {
    BACKLOG: board.BACKLOG.filter(t => t.id !== ticketId),
    TODO: board.TODO.filter(t => t.id !== ticketId),
    IN_PROGRESS: board.IN_PROGRESS.filter(t => t.id !== ticketId),
    DONE: board.DONE.filter(t => t.id !== ticketId),
  }

  next[status] = [...next[status], updated].sort((a, b) => a.position - b.position)
  return next
}

function applyComplete(board: BoardData, ticketId: number): BoardData {
  const ticket = findTicket(board, ticketId)
  if (!ticket) return board

  const minDonePos = board.DONE.length > 0
    ? Math.min(...board.DONE.map(t => t.position)) - 1024
    : 0

  const updated: Ticket = {
    ...ticket,
    status: 'DONE',
    position: minDonePos,
    completedAt: new Date().toISOString(),
  }

  return {
    BACKLOG: board.BACKLOG.filter(t => t.id !== ticketId),
    TODO: board.TODO.filter(t => t.id !== ticketId),
    IN_PROGRESS: board.IN_PROGRESS.filter(t => t.id !== ticketId),
    DONE: [updated, ...board.DONE],
  }
}

function findTicket(board: BoardData, id: number): Ticket | undefined {
  return [
    ...board.BACKLOG,
    ...board.TODO,
    ...board.IN_PROGRESS,
    ...board.DONE,
  ].find(t => t.id === id)
}
