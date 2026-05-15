/**
 * @jest-environment node
 */
// 에러 응답 형식 일관성 검증 — API_SPEC.md 공통 규칙
// { "error": { "code": "ERROR_CODE", "message": "..." } }

jest.mock(
  '../../src/server/services/ticketService',
  () => ({
    createTicket: jest.fn(),
    getBoard: jest.fn(),
    getTicketById: jest.fn(),
    updateTicket: jest.fn(),
    deleteTicket: jest.fn(),
    completeTicket: jest.fn(),
    reorderTicket: jest.fn(),
  }),
  { virtual: true }
)

import { GET as getBoard, POST as postTicket } from '../../app/api/tickets/route'
import { GET as getTicket, PATCH as patchTicket, DELETE as deleteTicket } from '../../app/api/tickets/[id]/route'
import { PATCH as completeTicket } from '../../app/api/tickets/[id]/complete/route'
import { PATCH as reorderTicket } from '../../app/api/tickets/reorder/route'

function makeRequest(body: unknown, method = 'POST') {
  return new Request('http://localhost', {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
}

function makeParams(id: string) {
  return { params: Promise.resolve({ id }) }
}

function isValidErrorShape(body: unknown): body is { error: { code: string; message: string } } {
  if (typeof body !== 'object' || body === null) return false
  const b = body as Record<string, unknown>
  if (typeof b.error !== 'object' || b.error === null) return false
  const e = b.error as Record<string, unknown>
  return typeof e.code === 'string' && typeof e.message === 'string'
}

describe('에러 응답 형식 — { error: { code, message } } 일관성', () => {
  let svc: Record<string, jest.Mock>

  beforeEach(() => {
    svc = jest.requireMock('../../src/server/services/ticketService')
    Object.values(svc).forEach((m) => (m as jest.Mock).mockReset())
  })

  describe('VALIDATION_ERROR (400)', () => {
    test('POST /api/tickets — 제목 누락', async () => {
      const res = await postTicket(makeRequest({}))
      const body = await res.json()
      expect(res.status).toBe(400)
      expect(isValidErrorShape(body)).toBe(true)
      expect(body.error.code).toBe('VALIDATION_ERROR')
    })

    test('PATCH /api/tickets/:id — 잘못된 ID 형식', async () => {
      const res = await patchTicket(makeRequest({ title: '수정' }, 'PATCH'), makeParams('abc'))
      const body = await res.json()
      expect(res.status).toBe(400)
      expect(isValidErrorShape(body)).toBe(true)
      expect(body.error.code).toBe('VALIDATION_ERROR')
    })

    test('PATCH /api/tickets/reorder — DONE status 전송', async () => {
      const res = await reorderTicket(makeRequest({ ticketId: 1, status: 'DONE', position: 0 }, 'PATCH'))
      const body = await res.json()
      expect(res.status).toBe(400)
      expect(isValidErrorShape(body)).toBe(true)
      expect(body.error.code).toBe('VALIDATION_ERROR')
    })
  })

  describe('TICKET_NOT_FOUND (404)', () => {
    test('GET /api/tickets/:id — 없는 티켓', async () => {
      svc.getTicketById.mockResolvedValue(null)
      const res = await getTicket(new Request('http://localhost'), makeParams('9999'))
      const body = await res.json()
      expect(res.status).toBe(404)
      expect(isValidErrorShape(body)).toBe(true)
      expect(body.error.code).toBe('TICKET_NOT_FOUND')
    })

    test('PATCH /api/tickets/:id — 없는 티켓', async () => {
      svc.updateTicket.mockResolvedValue(null)
      const res = await patchTicket(makeRequest({ title: '수정' }, 'PATCH'), makeParams('9999'))
      const body = await res.json()
      expect(res.status).toBe(404)
      expect(isValidErrorShape(body)).toBe(true)
      expect(body.error.code).toBe('TICKET_NOT_FOUND')
    })

    test('DELETE /api/tickets/:id — 없는 티켓', async () => {
      svc.deleteTicket.mockResolvedValue(false)
      const res = await deleteTicket(new Request('http://localhost'), makeParams('9999'))
      const body = await res.json()
      expect(res.status).toBe(404)
      expect(isValidErrorShape(body)).toBe(true)
      expect(body.error.code).toBe('TICKET_NOT_FOUND')
    })

    test('PATCH /api/tickets/:id/complete — 없는 티켓', async () => {
      svc.completeTicket.mockResolvedValue(null)
      const res = await completeTicket(new Request('http://localhost'), makeParams('9999'))
      const body = await res.json()
      expect(res.status).toBe(404)
      expect(isValidErrorShape(body)).toBe(true)
      expect(body.error.code).toBe('TICKET_NOT_FOUND')
    })

    test('PATCH /api/tickets/reorder — 없는 티켓', async () => {
      svc.reorderTicket.mockResolvedValue(null)
      const res = await reorderTicket(makeRequest({ ticketId: 9999, status: 'TODO', position: 0 }, 'PATCH'))
      const body = await res.json()
      expect(res.status).toBe(404)
      expect(isValidErrorShape(body)).toBe(true)
      expect(body.error.code).toBe('TICKET_NOT_FOUND')
    })
  })

  describe('INTERNAL_ERROR (500) — withErrorHandler 래퍼', () => {
    test('GET /api/tickets — 서비스 예외 → 500, INTERNAL_ERROR', async () => {
      svc.getBoard.mockRejectedValue(new Error('DB connection failed'))
      const res = await getBoard()
      const body = await res.json()
      expect(res.status).toBe(500)
      expect(isValidErrorShape(body)).toBe(true)
      expect(body.error.code).toBe('INTERNAL_ERROR')
    })

    test('POST /api/tickets — 서비스 예외 → 500, INTERNAL_ERROR', async () => {
      svc.createTicket.mockRejectedValue(new Error('DB error'))
      const res = await postTicket(makeRequest({ title: '할일' }))
      const body = await res.json()
      expect(res.status).toBe(500)
      expect(isValidErrorShape(body)).toBe(true)
      expect(body.error.code).toBe('INTERNAL_ERROR')
    })

    test('GET /api/tickets/:id — 서비스 예외 → 500, INTERNAL_ERROR', async () => {
      svc.getTicketById.mockRejectedValue(new Error('DB error'))
      const res = await getTicket(new Request('http://localhost'), makeParams('1'))
      const body = await res.json()
      expect(res.status).toBe(500)
      expect(isValidErrorShape(body)).toBe(true)
      expect(body.error.code).toBe('INTERNAL_ERROR')
    })

    test('PATCH /api/tickets/:id — 서비스 예외 → 500, INTERNAL_ERROR', async () => {
      svc.updateTicket.mockRejectedValue(new Error('DB error'))
      const res = await patchTicket(makeRequest({ title: '수정' }, 'PATCH'), makeParams('1'))
      const body = await res.json()
      expect(res.status).toBe(500)
      expect(isValidErrorShape(body)).toBe(true)
      expect(body.error.code).toBe('INTERNAL_ERROR')
    })

    test('DELETE /api/tickets/:id — 서비스 예외 → 500, INTERNAL_ERROR', async () => {
      svc.deleteTicket.mockRejectedValue(new Error('DB error'))
      const res = await deleteTicket(new Request('http://localhost'), makeParams('1'))
      const body = await res.json()
      expect(res.status).toBe(500)
      expect(isValidErrorShape(body)).toBe(true)
      expect(body.error.code).toBe('INTERNAL_ERROR')
    })

    test('PATCH /api/tickets/:id/complete — 서비스 예외 → 500, INTERNAL_ERROR', async () => {
      svc.completeTicket.mockRejectedValue(new Error('DB error'))
      const res = await completeTicket(new Request('http://localhost'), makeParams('1'))
      const body = await res.json()
      expect(res.status).toBe(500)
      expect(isValidErrorShape(body)).toBe(true)
      expect(body.error.code).toBe('INTERNAL_ERROR')
    })

    test('PATCH /api/tickets/reorder — 서비스 예외 → 500, INTERNAL_ERROR', async () => {
      svc.reorderTicket.mockRejectedValue(new Error('DB error'))
      const res = await reorderTicket(makeRequest({ ticketId: 1, status: 'TODO', position: 0 }, 'PATCH'))
      const body = await res.json()
      expect(res.status).toBe(500)
      expect(isValidErrorShape(body)).toBe(true)
      expect(body.error.code).toBe('INTERNAL_ERROR')
    })
  })
})
