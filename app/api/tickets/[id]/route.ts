import { NextResponse } from 'next/server'
import { getTicketById, updateTicket, deleteTicket } from '@/server/services/ticketService'
import { updateTicketSchema } from '@/shared/validations/ticket'
import { withErrorHandler } from '@/server/middleware/errorHandler'

type Params = { params: Promise<{ id: string }> }

function parseId(raw: string) {
  const n = Number(raw)
  return Number.isInteger(n) && n > 0 ? n : null
}

export const GET = withErrorHandler(async (_req: Request, { params }: Params) => {
  const { id: rawId } = await params
  const id = parseId(rawId)
  if (id === null) {
    return NextResponse.json({ error: { code: 'VALIDATION_ERROR', message: '유효하지 않은 ID입니다' } }, { status: 400 })
  }

  const ticket = await getTicketById(id)
  if (!ticket) {
    return NextResponse.json({ error: { code: 'TICKET_NOT_FOUND', message: '티켓을 찾을 수 없습니다' } }, { status: 404 })
  }
  return NextResponse.json(ticket)
})

export const PATCH = withErrorHandler(async (request: Request, { params }: Params) => {
  const { id: rawId } = await params
  const id = parseId(rawId)
  if (id === null) {
    return NextResponse.json({ error: { code: 'VALIDATION_ERROR', message: '유효하지 않은 ID입니다' } }, { status: 400 })
  }

  const body = await request.json()
  const result = updateTicketSchema.safeParse(body)
  if (!result.success) {
    const { message } = result.error.errors[0]
    return NextResponse.json({ error: { code: 'VALIDATION_ERROR', message } }, { status: 400 })
  }

  const ticket = await updateTicket(id, result.data)
  if (!ticket) {
    return NextResponse.json({ error: { code: 'TICKET_NOT_FOUND', message: '티켓을 찾을 수 없습니다' } }, { status: 404 })
  }
  return NextResponse.json(ticket)
})

export const DELETE = withErrorHandler(async (_req: Request, { params }: Params) => {
  const { id: rawId } = await params
  const id = parseId(rawId)
  if (id === null) {
    return NextResponse.json({ error: { code: 'VALIDATION_ERROR', message: '유효하지 않은 ID입니다' } }, { status: 400 })
  }

  const deleted = await deleteTicket(id)
  if (!deleted) {
    return NextResponse.json({ error: { code: 'TICKET_NOT_FOUND', message: '티켓을 찾을 수 없습니다' } }, { status: 404 })
  }
  return new NextResponse(null, { status: 204 })
})
