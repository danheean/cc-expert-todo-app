import { NextResponse } from 'next/server'
import { reorderTicket } from '@/server/services/ticketService'
import { reorderTicketSchema } from '@/shared/validations/ticket'
import { withErrorHandler } from '@/server/middleware/errorHandler'

export const PATCH = withErrorHandler(async (request: Request) => {
  const body = await request.json()
  const result = reorderTicketSchema.safeParse(body)
  if (!result.success) {
    const { message } = result.error.errors[0]
    return NextResponse.json({ error: { code: 'VALIDATION_ERROR', message } }, { status: 400 })
  }

  const data = await reorderTicket(result.data)
  if (!data) {
    return NextResponse.json({ error: { code: 'TICKET_NOT_FOUND', message: '티켓을 찾을 수 없습니다' } }, { status: 404 })
  }
  return NextResponse.json(data)
})
