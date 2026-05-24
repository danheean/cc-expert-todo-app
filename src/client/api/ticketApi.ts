import type { Ticket, BoardData } from '@/shared/types'
import type { CreateTicketInput, UpdateTicketInput, ReorderTicketInput } from '@/shared/validations/ticket'
import type { ApiErrorResponse } from '@/shared/types'

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, init)
  if (!res.ok) {
    const body: ApiErrorResponse = await res.json()
    throw new Error(body.error.message)
  }
  // 204 No Content
  if (res.status === 204) return undefined as T
  return res.json() as Promise<T>
}

export function getBoard(): Promise<BoardData> {
  return request<BoardData>('/api/tickets')
}

export function createTicket(data: CreateTicketInput): Promise<Ticket> {
  return request<Ticket>('/api/tickets', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
}

export function updateTicket(id: number, data: UpdateTicketInput): Promise<Ticket> {
  return request<Ticket>(`/api/tickets/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
}

export function removeTicket(id: number): Promise<void> {
  return request<void>(`/api/tickets/${id}`, { method: 'DELETE' })
}

export function reorderTicket(data: ReorderTicketInput): Promise<Ticket> {
  return request<Ticket>('/api/tickets/reorder', {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
}

export function completeTicket(id: number): Promise<Ticket> {
  return request<Ticket>(`/api/tickets/${id}/complete`, { method: 'PATCH' })
}

export function duplicateTicket(id: number): Promise<Ticket> {
  return request<Ticket>(`/api/tickets/${id}/duplicate`, { method: 'POST' })
}

export function getTicketHistory(month: string): Promise<{ tickets: Ticket[] }> {
  return request<{ tickets: Ticket[] }>(`/api/tickets/history?month=${encodeURIComponent(month)}`)
}
