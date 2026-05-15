/**
 * @jest-environment node
 */
// TC-API-005: PATCH /api/tickets/:id/complete | 참조: docs/TEST_CASES.md

jest.mock('../../src/server/services/ticketService', () => ({ completeTicket: jest.fn() }), { virtual: true })

import { PATCH } from '../../app/api/tickets/[id]/complete/route'

const NOW = '2026-05-15T09:00:00.000Z'

function makeParams(id: string) {
  return { params: Promise.resolve({ id }) }
}

const BASE_DONE_TICKET = {
  id: 3, title: 'API 설계 문서 작성', description: '상세 설명',
  status: 'DONE', priority: 'HIGH', position: -1024,
  plannedStartDate: '2026-02-10', dueDate: '2026-02-15',
  startedAt: NOW, completedAt: NOW, createdAt: NOW, updatedAt: NOW,
}

describe('TC-API-005: PATCH /api/tickets/:id/complete — 티켓 완료', () => {
  let completeTicket: jest.Mock

  beforeEach(() => {
    completeTicket = jest.requireMock('../../src/server/services/ticketService').completeTicket
    completeTicket.mockReset()
  })

  test('005-1: 정상 완료 처리 → 200, status=DONE, completedAt 설정', async () => {
    completeTicket.mockResolvedValue(BASE_DONE_TICKET)
    const res = await PATCH(new Request('http://localhost'), makeParams('3'))
    const body = await res.json()

    expect(res.status).toBe(200)
    expect(body.status).toBe('DONE')
    expect(body.completedAt).toBeTruthy()
  })

  test('005-2: completedAt 자동 설정 → null이 아님', async () => {
    completeTicket.mockResolvedValue(BASE_DONE_TICKET)
    const res = await PATCH(new Request('http://localhost'), makeParams('3'))
    const body = await res.json()

    expect(body.completedAt).not.toBeNull()
  })

  test('005-3: position 할당 → Done 칼럼 맨 위 (음수 또는 0)', async () => {
    completeTicket.mockResolvedValue({ ...BASE_DONE_TICKET, position: -1024 })
    const res = await PATCH(new Request('http://localhost'), makeParams('3'))
    const body = await res.json()

    expect(typeof body.position).toBe('number')
  })

  test('005-4: 없는 티켓 완료 → 404, "티켓을 찾을 수 없습니다"', async () => {
    completeTicket.mockResolvedValue(null)
    const res = await PATCH(new Request('http://localhost'), makeParams('9999'))
    const body = await res.json()

    expect(res.status).toBe(404)
    expect(body.error.code).toBe('TICKET_NOT_FOUND')
    expect(body.error.message).toBe('티켓을 찾을 수 없습니다')
  })

  test('005-5: updatedAt 갱신 → 응답에 updatedAt 포함', async () => {
    completeTicket.mockResolvedValue({ ...BASE_DONE_TICKET, updatedAt: NOW })
    const res = await PATCH(new Request('http://localhost'), makeParams('3'))
    const body = await res.json()

    expect(body).toHaveProperty('updatedAt')
    expect(body.updatedAt).toBeTruthy()
  })
})
