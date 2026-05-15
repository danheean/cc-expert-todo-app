/**
 * @jest-environment node
 */
// TC-API-001: POST /api/tickets — 티켓 생성 | 참조: docs/TEST_CASES.md

jest.mock(
  '../../src/server/services/ticketService',
  () => ({ createTicket: jest.fn() }),
  { virtual: true }
)

import { POST } from '../../app/api/tickets/route'

const FUTURE_DATE = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
  .toISOString()
  .split('T')[0]

function makePostRequest(body: unknown): Request {
  return new Request('http://localhost/api/tickets', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
}

const BASE_MOCK_TICKET = {
  id: 1,
  status: 'BACKLOG',
  position: 0,
  plannedStartDate: null,
  dueDate: null,
  startedAt: null,
  completedAt: null,
  createdAt: '2026-05-15T00:00:00.000Z',
  updatedAt: '2026-05-15T00:00:00.000Z',
}

describe('TC-API-001: POST /api/tickets — 티켓 생성', () => {
  let createTicket: jest.Mock

  beforeEach(() => {
    createTicket = jest.requireMock(
      '../../src/server/services/ticketService'
    ).createTicket
    createTicket.mockReset()
  })

  describe('성공 케이스', () => {
    test('001-1: 필수 필드만으로 생성 → 201, status=BACKLOG, priority=MEDIUM', async () => {
      createTicket.mockResolvedValue({
        ...BASE_MOCK_TICKET,
        title: '테스트 할일',
        description: null,
        priority: 'MEDIUM',
      })

      const res = await POST(makePostRequest({ title: '테스트 할일' }))
      const body = await res.json()

      expect(res.status).toBe(201)
      expect(body.status).toBe('BACKLOG')
      expect(body.priority).toBe('MEDIUM')
      expect(body.description).toBeNull()
    })

    test('001-2: 전체 필드로 생성 → 201, 모든 필드 반영', async () => {
      createTicket.mockResolvedValue({
        ...BASE_MOCK_TICKET,
        title: 'API 설계 문서 작성',
        description: 'REST API 엔드포인트 정의',
        priority: 'HIGH',
        plannedStartDate: '2026-06-01',
        dueDate: FUTURE_DATE,
      })

      const res = await POST(makePostRequest({
        title: 'API 설계 문서 작성',
        description: 'REST API 엔드포인트 정의',
        priority: 'HIGH',
        plannedStartDate: '2026-06-01',
        dueDate: FUTURE_DATE,
      }))
      const body = await res.json()

      expect(res.status).toBe(201)
      expect(body.title).toBe('API 설계 문서 작성')
      expect(body.description).toBe('REST API 엔드포인트 정의')
      expect(body.status).toBe('BACKLOG')
      expect(body.priority).toBe('HIGH')
      expect(body.plannedStartDate).toBe('2026-06-01')
      expect(body.dueDate).toBe(FUTURE_DATE)
    })

    test('001-10: position 자동 할당 — 두 번째 생성 티켓의 position이 더 작음', async () => {
      createTicket
        .mockResolvedValueOnce({ ...BASE_MOCK_TICKET, title: '첫 번째', position: 0 })
        .mockResolvedValueOnce({ ...BASE_MOCK_TICKET, id: 2, title: '두 번째', position: -1024 })

      const res1 = await POST(makePostRequest({ title: '첫 번째' }))
      const res2 = await POST(makePostRequest({ title: '두 번째' }))

      const body1 = await res1.json()
      const body2 = await res2.json()

      expect(res1.status).toBe(201)
      expect(res2.status).toBe(201)
      expect(body2.position).toBeLessThan(body1.position)
    })

    test('001-11: startedAt/completedAt 초기값 → null', async () => {
      createTicket.mockResolvedValue({
        ...BASE_MOCK_TICKET,
        title: '테스트',
        priority: 'MEDIUM',
      })

      const res = await POST(makePostRequest({ title: '테스트' }))
      const body = await res.json()

      expect(body.startedAt).toBeNull()
      expect(body.completedAt).toBeNull()
    })
  })

  describe('실패 케이스 — 검증 오류 (400)', () => {
    test('001-3: 제목 누락 → 400, "제목을 입력해주세요"', async () => {
      const res = await POST(makePostRequest({}))
      const body = await res.json()

      expect(res.status).toBe(400)
      expect(body.error.code).toBe('VALIDATION_ERROR')
      expect(body.error.message).toBe('제목을 입력해주세요')
      expect(createTicket).not.toHaveBeenCalled()
    })

    test('001-4: 빈 제목 → 400, "제목을 입력해주세요"', async () => {
      const res = await POST(makePostRequest({ title: '' }))
      const body = await res.json()

      expect(res.status).toBe(400)
      expect(body.error.code).toBe('VALIDATION_ERROR')
      expect(body.error.message).toBe('제목을 입력해주세요')
      expect(createTicket).not.toHaveBeenCalled()
    })

    test('001-5: 공백만 제목 → 400, "제목을 입력해주세요"', async () => {
      const res = await POST(makePostRequest({ title: '   ' }))
      const body = await res.json()

      expect(res.status).toBe(400)
      expect(body.error.code).toBe('VALIDATION_ERROR')
      expect(body.error.message).toBe('제목을 입력해주세요')
      expect(createTicket).not.toHaveBeenCalled()
    })

    test('001-6: 제목 200자 초과 → 400, "제목은 200자 이내로 입력해주세요"', async () => {
      const res = await POST(makePostRequest({ title: 'a'.repeat(201) }))
      const body = await res.json()

      expect(res.status).toBe(400)
      expect(body.error.code).toBe('VALIDATION_ERROR')
      expect(body.error.message).toBe('제목은 200자 이내로 입력해주세요')
      expect(createTicket).not.toHaveBeenCalled()
    })

    test('001-7: 설명 1000자 초과 → 400, "설명은 1000자 이내로 입력해주세요"', async () => {
      const res = await POST(makePostRequest({ title: '할일', description: 'a'.repeat(1001) }))
      const body = await res.json()

      expect(res.status).toBe(400)
      expect(body.error.code).toBe('VALIDATION_ERROR')
      expect(body.error.message).toBe('설명은 1000자 이내로 입력해주세요')
      expect(createTicket).not.toHaveBeenCalled()
    })

    test('001-8: 잘못된 우선순위 → 400, "우선순위는 LOW, MEDIUM, HIGH 중 선택해주세요"', async () => {
      const res = await POST(makePostRequest({ title: '할일', priority: 'URGENT' }))
      const body = await res.json()

      expect(res.status).toBe(400)
      expect(body.error.code).toBe('VALIDATION_ERROR')
      expect(body.error.message).toBe('우선순위는 LOW, MEDIUM, HIGH 중 선택해주세요')
      expect(createTicket).not.toHaveBeenCalled()
    })

    test('001-9: 과거 종료예정일 → 400, "종료예정일은 오늘 이후 날짜를 선택해주세요"', async () => {
      const res = await POST(makePostRequest({ title: '할일', dueDate: '2020-01-01' }))
      const body = await res.json()

      expect(res.status).toBe(400)
      expect(body.error.code).toBe('VALIDATION_ERROR')
      expect(body.error.message).toBe('종료예정일은 오늘 이후 날짜를 선택해주세요')
      expect(createTicket).not.toHaveBeenCalled()
    })
  })
})
