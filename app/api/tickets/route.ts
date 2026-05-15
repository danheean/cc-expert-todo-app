import { NextResponse } from 'next/server'
import { createTicket, getBoard } from '@/server/services/ticketService'
import { createTicketSchema } from '@/shared/validations/ticket'

export async function GET() {
  const data = await getBoard()
  return NextResponse.json(data)
}

export async function POST(request: Request) {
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
}
