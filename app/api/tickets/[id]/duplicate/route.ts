import { NextResponse } from 'next/server'
import { duplicateTicket } from '@/server/services/ticketService'
import { withErrorHandler } from '@/server/middleware/errorHandler'

type Params = { params: Promise<{ id: string }> }

function parseId(raw: string) {
  const n = Number(raw)
  return Number.isInteger(n) && n > 0 ? n : null
}

export const POST = withErrorHandler(async (_req: Request, { params }: Params) => {
  const { id: rawId } = await params
  const id = parseId(rawId)
  if (id === null) {
    return NextResponse.json({ error: { code: 'VALIDATION_ERROR', message: '유효하지 않은 ID입니다' } }, { status: 400 })
  }

  const ticket = await duplicateTicket(id)
  if (!ticket) {
    return NextResponse.json({ error: { code: 'TICKET_NOT_FOUND', message: '티켓을 찾을 수 없습니다' } }, { status: 404 })
  }
  return NextResponse.json(ticket, { status: 201 })
})
