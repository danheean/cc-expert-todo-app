import { eq, min } from 'drizzle-orm'
import { db } from '@/server/db'
import { tickets } from '@/server/db/schema'
import type { CreateTicketInput } from '@/shared/validations/ticket'

type Ticket = typeof tickets.$inferSelect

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
