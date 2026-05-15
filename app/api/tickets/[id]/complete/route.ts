import { NextResponse } from 'next/server'
import { completeTicket } from '@/server/services/ticketService'

type Params = { params: Promise<{ id: string }> }

export async function PATCH(_req: Request, { params }: Params) {
  const { id: rawId } = await params
  const id = Number(rawId)
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ error: { code: 'VALIDATION_ERROR', message: '유효하지 않은 ID입니다' } }, { status: 400 })
  }

  const ticket = await completeTicket(id)
  if (!ticket) {
    return NextResponse.json({ error: { code: 'TICKET_NOT_FOUND', message: '티켓을 찾을 수 없습니다' } }, { status: 404 })
  }
  return NextResponse.json(ticket)
}
