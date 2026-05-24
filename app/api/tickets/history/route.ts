import { NextResponse } from 'next/server'
import { getTicketHistory } from '@/server/services/ticketService'
import { withErrorHandler } from '@/server/middleware/errorHandler'

const MONTH_REGEX = /^\d{4}-\d{2}$/

export const GET = withErrorHandler(async (request: Request) => {
  const { searchParams } = new URL(request.url)
  const month = searchParams.get('month')

  if (!month || !MONTH_REGEX.test(month)) {
    return NextResponse.json(
      { error: { code: 'VALIDATION_ERROR', message: 'month 파라미터가 필요합니다 (예: 2026-05)' } },
      { status: 400 },
    )
  }

  const ticketList = await getTicketHistory(month)
  return NextResponse.json({ tickets: ticketList })
})
