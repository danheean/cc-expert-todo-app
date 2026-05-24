import { NextResponse } from 'next/server'
import { createTicket, getBoard } from '@/server/services/ticketService'
import { createTicketSchema } from '@/shared/validations/ticket'
import { withErrorHandler } from '@/server/middleware/errorHandler'

export const GET = withErrorHandler(async () => {
  const { board } = await getBoard()
  return NextResponse.json(board)
})

export const POST = withErrorHandler(async (request: Request) => {
  const body = await request.json()

  const result = createTicketSchema.safeParse(body)
  if (!result.success) {
    const { message } = result.error.errors[0]
    return NextResponse.json(
      { error: { code: 'VALIDATION_ERROR', message } },
      { status: 400 }
    )
  }

  const ticket = await createTicket(result.data)
  return NextResponse.json(ticket, { status: 201 })
})
