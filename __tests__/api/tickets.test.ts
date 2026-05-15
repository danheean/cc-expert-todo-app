/**
 * @jest-environment node
 */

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

describe('POST /api/tickets', () => {
  let createTicket: jest.Mock

  beforeEach(() => {
    createTicket = jest.requireMock(
      '../../src/server/services/ticketService'
    ).createTicket
    createTicket.mockReset()
  })

  describe('성공 케이스', () => {
    test('모든 필드를 포함한 정상 생성 → 201', async () => {
      createTicket.mockResolvedValue({
        ...BASE_MOCK_TICKET,
        title: 'API 설계 문서 작성',
        description: 'REST API 엔드포인트 정의',
        priority: 'HIGH',
        plannedStartDate: '2026-06-01',
        dueDate: FUTURE_DATE,
      })

      const req = makePostRequest({
        title: 'API 설계 문서 작성',
        description: 'REST API 엔드포인트 정의',
        priority: 'HIGH',
        plannedStartDate: '2026-06-01',
        dueDate: FUTURE_DATE,
      })

      const res = await POST(req)
      const body = await res.json()

      expect(res.status).toBe(201)
      expect(body.id).toBeDefined()
      expect(body.title).toBe('API 설계 문서 작성')
      expect(body.description).toBe('REST API 엔드포인트 정의')
      expect(body.status).toBe('BACKLOG')
      expect(body.priority).toBe('HIGH')
      expect(body.startedAt).toBeNull()
      expect(body.completedAt).toBeNull()
    })

    test('제목만으로 최소 생성 → 201, priority가 MEDIUM', async () => {
      createTicket.mockResolvedValue({
        ...BASE_MOCK_TICKET,
        title: '테스트 할일',
        description: null,
        priority: 'MEDIUM',
      })

      const req = makePostRequest({ title: '테스트 할일' })

      const res = await POST(req)
      const body = await res.json()

      expect(res.status).toBe(201)
      expect(body.status).toBe('BACKLOG')
      expect(body.priority).toBe('MEDIUM')
      expect(body.description).toBeNull()
      expect(body.startedAt).toBeNull()
      expect(body.completedAt).toBeNull()
    })
  })

  describe('실패 케이스 — 검증 오류 (400)', () => {
    test('제목 누락 → 400, "제목을 입력해주세요"', async () => {
      const req = makePostRequest({})

      const res = await POST(req)
      const body = await res.json()

      expect(res.status).toBe(400)
      expect(body.error.code).toBe('VALIDATION_ERROR')
      expect(body.error.message).toBe('제목을 입력해주세요')
      expect(createTicket).not.toHaveBeenCalled()
    })

    test('제목 200자 초과 → 400, "제목은 200자 이내로 입력해주세요"', async () => {
      const req = makePostRequest({ title: 'a'.repeat(201) })

      const res = await POST(req)
      const body = await res.json()

      expect(res.status).toBe(400)
      expect(body.error.code).toBe('VALIDATION_ERROR')
      expect(body.error.message).toBe('제목은 200자 이내로 입력해주세요')
      expect(createTicket).not.toHaveBeenCalled()
    })

    test('과거 마감일 → 400, "종료예정일은 오늘 이후 날짜를 선택해주세요"', async () => {
      const req = makePostRequest({ title: '테스트 할일', dueDate: '2020-01-01' })

      const res = await POST(req)
      const body = await res.json()

      expect(res.status).toBe(400)
      expect(body.error.code).toBe('VALIDATION_ERROR')
      expect(body.error.message).toBe('종료예정일은 오늘 이후 날짜를 선택해주세요')
      expect(createTicket).not.toHaveBeenCalled()
    })

    test('잘못된 우선순위 값 → 400, "우선순위는 LOW, MEDIUM, HIGH 중 선택해주세요"', async () => {
      const req = makePostRequest({ title: '테스트 할일', priority: 'URGENT' })

      const res = await POST(req)
      const body = await res.json()

      expect(res.status).toBe(400)
      expect(body.error.code).toBe('VALIDATION_ERROR')
      expect(body.error.message).toBe('우선순위는 LOW, MEDIUM, HIGH 중 선택해주세요')
      expect(createTicket).not.toHaveBeenCalled()
    })

    test('공백만 있는 제목 → 400, "제목을 입력해주세요"', async () => {
      const req = makePostRequest({ title: '   ' })

      const res = await POST(req)
      const body = await res.json()

      expect(res.status).toBe(400)
      expect(body.error.code).toBe('VALIDATION_ERROR')
      expect(body.error.message).toBe('제목을 입력해주세요')
      expect(createTicket).not.toHaveBeenCalled()
    })

    test('설명 1000자 초과 → 400, "설명은 1000자 이내로 입력해주세요"', async () => {
      const req = makePostRequest({ title: '할일', description: 'a'.repeat(1001) })

      const res = await POST(req)
      const body = await res.json()

      expect(res.status).toBe(400)
      expect(body.error.code).toBe('VALIDATION_ERROR')
      expect(body.error.message).toBe('설명은 1000자 이내로 입력해주세요')
      expect(createTicket).not.toHaveBeenCalled()
    })
  })
})
