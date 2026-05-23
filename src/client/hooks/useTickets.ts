'use client'

import { useState, useCallback } from 'react'
import * as ticketApi from '@/client/api/ticketApi'
import type { BoardData } from '@/shared/types'
import type { CreateTicketInput, UpdateTicketInput } from '@/shared/validations/ticket'

type ReorderableStatus = 'BACKLOG' | 'TODO' | 'IN_PROGRESS'

export function useTickets(initialData: BoardData) {
  const [board, setBoard] = useState<BoardData>(initialData)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function refreshBoard() {
    const fresh = await ticketApi.getBoard()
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
        await ticketApi.createTicket(data)
        await refreshBoard()
      }),
    []
  )

  const update = useCallback(
    (id: number, data: UpdateTicketInput) =>
      run(async () => {
        await ticketApi.updateTicket(id, data)
        await refreshBoard()
      }),
    []
  )

  const remove = useCallback(
    (id: number) =>
      run(async () => {
        await ticketApi.removeTicket(id)
        await refreshBoard()
      }),
    []
  )

  const reorder = useCallback(
    (ticketId: number, status: ReorderableStatus, position: number) =>
      run(async () => {
        await ticketApi.reorderTicket({ ticketId, status, position })
        await refreshBoard()
      }),
    []
  )

  const complete = useCallback(
    (id: number) =>
      run(async () => {
        await ticketApi.completeTicket(id)
        await refreshBoard()
      }),
    []
  )

  return { board, isLoading, error, create, update, remove, reorder, complete }
}
