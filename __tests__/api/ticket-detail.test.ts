/**
 * @jest-environment node
 */
// TC-API-003~006: GET/PATCH/DELETE /api/tickets/:id | 참조: docs/TEST_CASES.md

jest.mock(
  '../../src/server/services/ticketService',
  () => ({ getTicketById: jest.fn(), updateTicket: jest.fn(), deleteTicket: jest.fn() }),
  { virtual: true }
)

import { GET, PATCH, DELETE } from '../../app/api/tickets/[id]/route'

const NOW = '2026-05-15T09:00:00.000Z'

function makeParams(id: string) {
  return { params: Promise.resolve({ id }) }
}

function makeRequest(body?: unknown) {
  return new Request('http://localhost/api/tickets/1', {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  })
}

const BASE_TICKET = {
  id: 1, title: 'API 설계 문서 작성', description: '상세 설명',
  status: 'IN_PROGRESS', priority: 'HIGH', position: 1,
  plannedStartDate: '2026-06-01', dueDate: '2026-12-31',
  startedAt: NOW, completedAt: null,
  createdAt: NOW, updatedAt: NOW, isOverdue: false,
}

describe('TC-API-003: GET /api/tickets/:id — 티켓 상세 조회', () => {
  let getTicketById: jest.Mock

  beforeEach(() => {
    getTicketById = jest.requireMock('../../src/server/services/ticketService').getTicketById
    getTicketById.mockReset()
  })

  test('003-1: 존재하는 티켓 → 200, 모든 필드 포함', async () => {
    getTicketById.mockResolvedValue(BASE_TICKET)
    const res = await GET(new Request('http://localhost'), makeParams('1'))
    const body = await res.json()

    expect(res.status).toBe(200)
    expect(body.id).toBe(1)
    expect(body.title).toBe('API 설계 문서 작성')
    expect(body).toHaveProperty('startedAt')
    expect(body).toHaveProperty('completedAt')
    expect(body).toHaveProperty('isOverdue')
  })

  test('003-2: 없는 티켓 → 404, "티켓을 찾을 수 없습니다"', async () => {
    getTicketById.mockResolvedValue(null)
    const res = await GET(new Request('http://localhost'), makeParams('9999'))
    const body = await res.json()

    expect(res.status).toBe(404)
    expect(body.error.code).toBe('TICKET_NOT_FOUND')
    expect(body.error.message).toBe('티켓을 찾을 수 없습니다')
  })

  test('003-3: 잘못된 id 형식 → 400, VALIDATION_ERROR', async () => {
    const res = await GET(new Request('http://localhost'), makeParams('abc'))
    const body = await res.json()

    expect(res.status).toBe(400)
    expect(body.error.code).toBe('VALIDATION_ERROR')
    expect(getTicketById).not.toHaveBeenCalled()
  })

  test('003-4: isOverdue 포함 → boolean 값 확인', async () => {
    getTicketById.mockResolvedValue({ ...BASE_TICKET, isOverdue: true })
    const res = await GET(new Request('http://localhost'), makeParams('1'))
    const body = await res.json()

    expect(typeof body.isOverdue).toBe('boolean')
  })
})

describe('TC-API-004: PATCH /api/tickets/:id — 티켓 수정', () => {
  let updateTicket: jest.Mock

  beforeEach(() => {
    updateTicket = jest.requireMock('../../src/server/services/ticketService').updateTicket
    updateTicket.mockReset()
  })

  test('004-1: 제목만 수정 → 200, 제목 변경', async () => {
    updateTicket.mockResolvedValue({ ...BASE_TICKET, title: '새 제목' })
    const res = await PATCH(makeRequest({ title: '새 제목' }), makeParams('1'))
    const body = await res.json()

    expect(res.status).toBe(200)
    expect(body.title).toBe('새 제목')
  })

  test('004-2: 우선순위 변경 → 200, priority 변경', async () => {
    updateTicket.mockResolvedValue({ ...BASE_TICKET, priority: 'LOW' })
    const res = await PATCH(makeRequest({ priority: 'LOW' }), makeParams('1'))
    const body = await res.json()

    expect(res.status).toBe(200)
    expect(body.priority).toBe('LOW')
  })

  test('004-3: 설명 삭제 → 200, description=null', async () => {
    updateTicket.mockResolvedValue({ ...BASE_TICKET, description: null })
    const res = await PATCH(makeRequest({ description: null }), makeParams('1'))
    const body = await res.json()

    expect(res.status).toBe(200)
    expect(body.description).toBeNull()
  })

  test('004-4: 종료예정일 삭제 → 200, dueDate=null', async () => {
    updateTicket.mockResolvedValue({ ...BASE_TICKET, dueDate: null })
    const res = await PATCH(makeRequest({ dueDate: null }), makeParams('1'))
    const body = await res.json()

    expect(res.status).toBe(200)
    expect(body.dueDate).toBeNull()
  })

  test('004-5: 시작예정일 수정 → 200, plannedStartDate 변경', async () => {
    updateTicket.mockResolvedValue({ ...BASE_TICKET, plannedStartDate: '2026-03-01' })
    const res = await PATCH(makeRequest({ plannedStartDate: '2026-03-01' }), makeParams('1'))
    const body = await res.json()

    expect(res.status).toBe(200)
    expect(body.plannedStartDate).toBe('2026-03-01')
  })

  test('004-6: 시작예정일 삭제 → 200, plannedStartDate=null', async () => {
    updateTicket.mockResolvedValue({ ...BASE_TICKET, plannedStartDate: null })
    const res = await PATCH(makeRequest({ plannedStartDate: null }), makeParams('1'))
    const body = await res.json()

    expect(res.status).toBe(200)
    expect(body.plannedStartDate).toBeNull()
  })

  test('004-7: 없는 티켓 수정 → 404, "티켓을 찾을 수 없습니다"', async () => {
    updateTicket.mockResolvedValue(null)
    const res = await PATCH(makeRequest({ title: '수정' }), makeParams('9999'))
    const body = await res.json()

    expect(res.status).toBe(404)
    expect(body.error.code).toBe('TICKET_NOT_FOUND')
  })

  test('004-8: updatedAt 갱신 → 응답에 updatedAt 포함', async () => {
    const newUpdated = '2026-05-15T10:00:00.000Z'
    updateTicket.mockResolvedValue({ ...BASE_TICKET, updatedAt: newUpdated })
    const res = await PATCH(makeRequest({ title: '수정' }), makeParams('1'))
    const body = await res.json()

    expect(body.updatedAt).toBe(newUpdated)
  })

  test('004-9: status 수정 불가 — updateTicketSchema에 status 없음', async () => {
    updateTicket.mockResolvedValue(BASE_TICKET)
    const res = await PATCH(makeRequest({ status: 'DONE' }), makeParams('1'))
    const body = await res.json()

    expect(res.status).toBe(200)
    if (updateTicket.mock.calls.length > 0) {
      expect(updateTicket.mock.calls[0][1]).not.toHaveProperty('status')
    }
  })
})

describe('TC-API-006: DELETE /api/tickets/:id — 티켓 삭제', () => {
  let deleteTicket: jest.Mock

  beforeEach(() => {
    deleteTicket = jest.requireMock('../../src/server/services/ticketService').deleteTicket
    deleteTicket.mockReset()
  })

  test('006-1: 정상 삭제 → 204', async () => {
    deleteTicket.mockResolvedValue(true)
    const res = await DELETE(new Request('http://localhost'), makeParams('1'))

    expect(res.status).toBe(204)
  })

  test('006-2: 없는 티켓 삭제 → 404, "티켓을 찾을 수 없습니다"', async () => {
    deleteTicket.mockResolvedValue(false)
    const res = await DELETE(new Request('http://localhost'), makeParams('9999'))
    const body = await res.json()

    expect(res.status).toBe(404)
    expect(body.error.code).toBe('TICKET_NOT_FOUND')
  })
})
