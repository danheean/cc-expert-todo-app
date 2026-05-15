export type TicketStatus = 'BACKLOG' | 'TODO' | 'IN_PROGRESS' | 'DONE'
export type TicketPriority = 'LOW' | 'MEDIUM' | 'HIGH'

export interface Ticket {
  id: number
  title: string
  description: string | null
  status: TicketStatus
  priority: TicketPriority
  position: number
  plannedStartDate: string | null
  dueDate: string | null
  startedAt: string | null
  completedAt: string | null
  createdAt: string
  updatedAt: string
  isOverdue?: boolean
}

export interface BoardData {
  BACKLOG: Ticket[]
  TODO: Ticket[]
  IN_PROGRESS: Ticket[]
  DONE: Ticket[]
}

export interface ApiError {
  code: string
  message: string
}

export interface ApiErrorResponse {
  error: ApiError
}
