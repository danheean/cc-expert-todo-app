/**
 * @jest-environment node
 */
// TC-API-007: PATCH /api/tickets/reorder | 참조: docs/TEST_CASES.md

jest.mock('../../src/server/services/ticketService', () => ({ reorderTicket: jest.fn() }), { virtual: true })

import { PATCH } from '../../app/api/tickets/reorder/route'

const NOW = '2026-05-15T09:00:00.000Z'

function makeRequest(body: unknown) {
  return new Request('http://localhost/api/tickets/reorder', {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
}

function makeTicketResult(overrides: Record<string, unknown> = {}) {
  return {
    ticket: {
      id: 3, title: 'API 설계 문서 작성', status: 'IN_PROGRESS', priority: 'HIGH',
      position: 0, plannedStartDate: null, dueDate: null,
      startedAt: NOW, completedAt: null, createdAt: NOW, updatedAt: NOW,
      ...overrides,
    },
    affected: [],
  }
}

describe('TC-API-007: PATCH /api/tickets/reorder — 상태/순서 변경', () => {
  let reorderTicket: jest.Mock

  beforeEach(() => {
    reorderTicket = jest.requireMock('../../src/server/services/ticketService').reorderTicket
    reorderTicket.mockReset()
  })

  test('007-1: 칼럼 간 이동 (BACKLOG→TODO) → status=TODO, position 갱신', async () => {
    reorderTicket.mockResolvedValue(makeTicketResult({ status: 'TODO', position: 512 }))
    const res = await PATCH(makeRequest({ ticketId: 3, status: 'TODO', position: 512 }))
    const body = await res.json()

    expect(res.status).toBe(200)
    expect(body.ticket.status).toBe('TODO')
    expect(body.ticket.position).toBe(512)
  })

  test('007-2: 같은 칼럼 내 순서 변경 → status 유지, position 변경', async () => {
    reorderTicket.mockResolvedValue(makeTicketResult({ status: 'IN_PROGRESS', position: 2048 }))
    const res = await PATCH(makeRequest({ ticketId: 3, status: 'IN_PROGRESS', position: 2048 }))
    const body = await res.json()

    expect(res.status).toBe(200)
    expect(body.ticket.status).toBe('IN_PROGRESS')
    expect(body.ticket.position).toBe(2048)
  })

  test('007-3: TODO 이동 시 startedAt 설정 → startedAt이 null이 아님', async () => {
    reorderTicket.mockResolvedValue(makeTicketResult({ status: 'TODO', startedAt: NOW }))
    const res = await PATCH(makeRequest({ ticketId: 3, status: 'TODO', position: 0 }))
    const body = await res.json()

    expect(body.ticket.startedAt).toBeTruthy()
  })

  test('007-4: BACKLOG 복귀 시 startedAt 초기화 → null', async () => {
    reorderTicket.mockResolvedValue(makeTicketResult({ status: 'BACKLOG', startedAt: null }))
    const res = await PATCH(makeRequest({ ticketId: 3, status: 'BACKLOG', position: 0 }))
    const body = await res.json()

    expect(body.ticket.startedAt).toBeNull()
  })

  test('007-5: Done에서 나가기 (DONE→TODO) → completedAt=null', async () => {
    reorderTicket.mockResolvedValue(makeTicketResult({ status: 'TODO', completedAt: null, startedAt: NOW }))
    const res = await PATCH(makeRequest({ ticketId: 3, status: 'TODO', position: 0 }))
    const body = await res.json()

    expect(body.ticket.completedAt).toBeNull()
  })

  test('007-6: Done에서 BACKLOG로 → completedAt=null, startedAt=null', async () => {
    reorderTicket.mockResolvedValue(makeTicketResult({ status: 'BACKLOG', completedAt: null, startedAt: null }))
    const res = await PATCH(makeRequest({ ticketId: 3, status: 'BACKLOG', position: 0 }))
    const body = await res.json()

    expect(body.ticket.completedAt).toBeNull()
    expect(body.ticket.startedAt).toBeNull()
  })

  test('007-7: IN_PROGRESS 이동 시 startedAt 유지', async () => {
    const startedAt = '2026-05-10T00:00:00.000Z'
    reorderTicket.mockResolvedValue(makeTicketResult({ status: 'IN_PROGRESS', startedAt }))
    const res = await PATCH(makeRequest({ ticketId: 3, status: 'IN_PROGRESS', position: 0 }))
    const body = await res.json()

    expect(body.ticket.startedAt).toBe(startedAt)
  })

  test('007-8: 다른 티켓 position 영향 → affected 배열 포함', async () => {
    reorderTicket.mockResolvedValue({
      ...makeTicketResult(),
      affected: [{ id: 5, position: 1024 }, { id: 8, position: 2048 }],
    })
    const res = await PATCH(makeRequest({ ticketId: 3, status: 'IN_PROGRESS', position: 0 }))
    const body = await res.json()

    expect(Array.isArray(body.affected)).toBe(true)
    expect(body.affected).toHaveLength(2)
  })

  test('007-9: DONE을 status로 전송 → 400, VALIDATION_ERROR', async () => {
    const res = await PATCH(makeRequest({ ticketId: 3, status: 'DONE', position: 0 }))
    const body = await res.json()

    expect(res.status).toBe(400)
    expect(body.error.code).toBe('VALIDATION_ERROR')
    expect(reorderTicket).not.toHaveBeenCalled()
  })

  test('007-10: 잘못된 status → 400, "상태는 BACKLOG, TODO, IN_PROGRESS 중 선택해주세요"', async () => {
    const res = await PATCH(makeRequest({ ticketId: 3, status: 'INVALID', position: 0 }))
    const body = await res.json()

    expect(res.status).toBe(400)
    expect(body.error.code).toBe('VALIDATION_ERROR')
    expect(body.error.message).toBe('상태는 BACKLOG, TODO, IN_PROGRESS 중 선택해주세요')
  })

  test('007-11: 없는 티켓 이동 → 404, "티켓을 찾을 수 없습니다"', async () => {
    reorderTicket.mockResolvedValue(null)
    const res = await PATCH(makeRequest({ ticketId: 9999, status: 'TODO', position: 0 }))
    const body = await res.json()

    expect(res.status).toBe(404)
    expect(body.error.code).toBe('TICKET_NOT_FOUND')
    expect(body.error.message).toBe('티켓을 찾을 수 없습니다')
  })

  test('007-12: updatedAt 갱신 → 응답에 updatedAt 포함', async () => {
    const updated = '2026-05-15T10:30:00.000Z'
    reorderTicket.mockResolvedValue(makeTicketResult({ updatedAt: updated }))
    const res = await PATCH(makeRequest({ ticketId: 3, status: 'IN_PROGRESS', position: 0 }))
    const body = await res.json()

    expect(body.ticket.updatedAt).toBe(updated)
  })
})
