import { and, asc, desc, eq, gte, lt, min } from 'drizzle-orm'
import { db } from '@/server/db'
import { tickets } from '@/server/db/schema'
import type { CreateTicketInput, UpdateTicketInput, ReorderTicketInput } from '@/shared/validations/ticket'

type Ticket = typeof tickets.$inferSelect
type TicketWithOverdue = Ticket & { isOverdue: boolean }

function calcIsOverdue(ticket: Ticket, todayStr: string): boolean {
  return ticket.dueDate != null && ticket.dueDate < todayStr && ticket.status !== 'DONE'
}

export async function createTicket(input: CreateTicketInput): Promise<Ticket> {
  const [minPosResult] = await db
    .select({ minPosition: min(tickets.position) })
    .from(tickets)
    .where(eq(tickets.status, 'BACKLOG'))

  const position = minPosResult?.minPosition != null ? minPosResult.minPosition - 1024 : 0

  const [ticket] = await db
    .insert(tickets)
    .values({
      title: input.title,
      description: input.description ?? null,
      status: 'BACKLOG',
      priority: input.priority ?? 'MEDIUM',
      position,
      plannedStartDate: input.plannedStartDate ?? null,
      dueDate: input.dueDate ?? null,
    })
    .returning()

  return ticket!
}

export async function getBoard(): Promise<{
  board: { BACKLOG: TicketWithOverdue[]; TODO: TicketWithOverdue[]; IN_PROGRESS: TicketWithOverdue[]; DONE: TicketWithOverdue[] }
  total: number
}> {
  const now = new Date()
  const cutoff = new Date(now.getTime() - 24 * 60 * 60 * 1000)
  const todayStr = now.toISOString().split('T')[0]

  const all = await db.select().from(tickets).orderBy(asc(tickets.position))

  const board = { BACKLOG: [] as TicketWithOverdue[], TODO: [] as TicketWithOverdue[], IN_PROGRESS: [] as TicketWithOverdue[], DONE: [] as TicketWithOverdue[] }

  for (const t of all) {
    if (t.status === 'DONE' && t.completedAt && t.completedAt < cutoff) continue
    const col = t.status as keyof typeof board
    if (col in board) board[col].push({ ...t, isOverdue: calcIsOverdue(t, todayStr) })
  }

  const total = Object.values(board).reduce((s, arr) => s + arr.length, 0)
  return { board, total }
}

export async function getTicketById(id: number): Promise<TicketWithOverdue | null> {
  const todayStr = new Date().toISOString().split('T')[0]
  const [ticket] = await db.select().from(tickets).where(eq(tickets.id, id))
  if (!ticket) return null
  return { ...ticket, isOverdue: calcIsOverdue(ticket, todayStr) }
}

export async function updateTicket(id: number, data: UpdateTicketInput): Promise<TicketWithOverdue | null> {
  const todayStr = new Date().toISOString().split('T')[0]
  const [updated] = await db
    .update(tickets)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(tickets.id, id))
    .returning()
  if (!updated) return null
  return { ...updated, isOverdue: calcIsOverdue(updated, todayStr) }
}

export async function completeTicket(id: number): Promise<Ticket | null> {
  const [minPosResult] = await db
    .select({ minPosition: min(tickets.position) })
    .from(tickets)
    .where(eq(tickets.status, 'DONE'))

  const position = minPosResult?.minPosition != null ? minPosResult.minPosition - 1024 : 0
  const now = new Date()

  const [updated] = await db
    .update(tickets)
    .set({ status: 'DONE', completedAt: now, position, updatedAt: now })
    .where(eq(tickets.id, id))
    .returning()

  return updated ?? null
}

export async function deleteTicket(id: number): Promise<boolean> {
  const [deleted] = await db
    .delete(tickets)
    .where(eq(tickets.id, id))
    .returning({ id: tickets.id })
  return !!deleted
}

export async function getTicketHistory(month: string): Promise<Ticket[]> {
  const [y, m] = month.split('-').map(Number)
  const start = new Date(y, m - 1, 1)
  const end = new Date(y, m, 1)

  return db
    .select()
    .from(tickets)
    .where(
      and(
        eq(tickets.status, 'DONE'),
        gte(tickets.completedAt, start),
        lt(tickets.completedAt, end),
      ),
    )
    .orderBy(desc(tickets.completedAt))
}

export async function duplicateTicket(id: number): Promise<Ticket | null> {
  const original = await getTicketById(id)
  if (!original) return null

  return createTicket({
    title: `복사본 — ${original.title}`,
    description: original.description ?? undefined,
    priority: original.priority as 'LOW' | 'MEDIUM' | 'HIGH',
    plannedStartDate: original.plannedStartDate ?? undefined,
    dueDate: original.dueDate ?? undefined,
  })
}

export async function reorderTicket(input: ReorderTicketInput): Promise<{
  ticket: Ticket
  affected: { id: number; position: number }[]
} | null> {
  const [existing] = await db.select().from(tickets).where(eq(tickets.id, input.ticketId))
  if (!existing) return null

  const now = new Date()
  const updates: Partial<typeof tickets.$inferInsert> = {
    status: input.status,
    position: input.position,
    updatedAt: now,
  }

  if (input.status === 'TODO' && existing.status !== 'TODO') {
    updates.startedAt = now
  } else if (input.status === 'BACKLOG' && existing.status === 'TODO') {
    updates.startedAt = null
  }

  if (existing.status === 'DONE') {
    updates.completedAt = null
  }

  const [updated] = await db
    .update(tickets)
    .set(updates)
    .where(eq(tickets.id, input.ticketId))
    .returning()

  return { ticket: updated!, affected: [] }
}
