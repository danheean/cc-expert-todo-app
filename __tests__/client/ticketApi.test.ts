// TC ticketApi | 참조: docs/FRONTEND_TASKS.md §2-A, docs/API_SPEC.md
import {
  getBoard,
  createTicket,
  updateTicket,
  removeTicket,
  reorderTicket,
  completeTicket,
} from '@/client/api/ticketApi'
import type { Ticket, BoardData } from '@/shared/types'
import type { CreateTicketInput, UpdateTicketInput, ReorderTicketInput } from '@/shared/validations/ticket'

// ──────────────────────────────────────────────
// Fixtures
// ──────────────────────────────────────────────
const MOCK_TICKET: Ticket = {
  id: 1,
  title: '테스트 티켓',
  description: null,
  status: 'BACKLOG',
  priority: 'MEDIUM',
  position: 1024,
  plannedStartDate: null,
  dueDate: null,
  startedAt: null,
  completedAt: null,
  createdAt: '2026-05-01T00:00:00.000Z',
  updatedAt: '2026-05-01T00:00:00.000Z',
}

const MOCK_BOARD: BoardData = {
  BACKLOG: [MOCK_TICKET],
  TODO: [],
  IN_PROGRESS: [],
  DONE: [],
}

// ──────────────────────────────────────────────
// Helpers
// ──────────────────────────────────────────────
function mockFetch(body: unknown, ok = true, status = 200) {
  global.fetch = jest.fn().mockResolvedValue({
    ok,
    status,
    json: jest.fn().mockResolvedValue(body),
  })
}

function lastCall() {
  return (global.fetch as jest.Mock).mock.calls[0] as [string, RequestInit?]
}

function lastBody() {
  const [, init] = lastCall()
  return JSON.parse(init?.body as string)
}

beforeEach(() => jest.resetAllMocks())

// ──────────────────────────────────────────────
// getBoard
// ──────────────────────────────────────────────
describe('getBoard', () => {
  test('GET /api/tickets 호출', async () => {
    mockFetch(MOCK_BOARD)
    await getBoard()
    const [url, init] = lastCall()
    expect(url).toBe('/api/tickets')
    expect(init?.method ?? 'GET').toBe('GET')
  })

  test('BoardData를 반환한다', async () => {
    mockFetch(MOCK_BOARD)
    const result = await getBoard()
    expect(result).toEqual(MOCK_BOARD)
  })

  test('에러 응답 시 error.message를 throw한다', async () => {
    mockFetch({ error: { code: 'SERVER_ERROR', message: '서버 오류' } }, false, 500)
    await expect(getBoard()).rejects.toThrow('서버 오류')
  })
})

// ──────────────────────────────────────────────
// createTicket
// ──────────────────────────────────────────────
describe('createTicket', () => {
  const input: CreateTicketInput = { title: '새 티켓', priority: 'HIGH' }

  test('POST /api/tickets 호출', async () => {
    mockFetch(MOCK_TICKET, true, 201)
    await createTicket(input)
    const [url, init] = lastCall()
    expect(url).toBe('/api/tickets')
    expect(init?.method).toBe('POST')
  })

  test('요청 body에 입력 데이터가 포함된다', async () => {
    mockFetch(MOCK_TICKET, true, 201)
    await createTicket(input)
    expect(lastBody()).toMatchObject({ title: '새 티켓', priority: 'HIGH' })
  })

  test('생성된 Ticket을 반환한다', async () => {
    mockFetch(MOCK_TICKET, true, 201)
    const result = await createTicket(input)
    expect(result).toEqual(MOCK_TICKET)
  })

  test('에러 응답 시 error.message를 throw한다', async () => {
    mockFetch({ error: { code: 'VALIDATION_ERROR', message: '제목을 입력해주세요' } }, false, 400)
    await expect(createTicket(input)).rejects.toThrow('제목을 입력해주세요')
  })
})

// ──────────────────────────────────────────────
// updateTicket
// ──────────────────────────────────────────────
describe('updateTicket', () => {
  const input: UpdateTicketInput = { title: '수정된 제목' }

  test('PATCH /api/tickets/:id 호출', async () => {
    mockFetch(MOCK_TICKET)
    await updateTicket(1, input)
    const [url, init] = lastCall()
    expect(url).toBe('/api/tickets/1')
    expect(init?.method).toBe('PATCH')
  })

  test('요청 body에 수정 데이터가 포함된다', async () => {
    mockFetch(MOCK_TICKET)
    await updateTicket(1, input)
    expect(lastBody()).toMatchObject({ title: '수정된 제목' })
  })

  test('수정된 Ticket을 반환한다', async () => {
    mockFetch(MOCK_TICKET)
    const result = await updateTicket(1, input)
    expect(result).toEqual(MOCK_TICKET)
  })

  test('에러 응답 시 error.message를 throw한다', async () => {
    mockFetch({ error: { code: 'NOT_FOUND', message: '티켓을 찾을 수 없습니다' } }, false, 404)
    await expect(updateTicket(999, input)).rejects.toThrow('티켓을 찾을 수 없습니다')
  })
})

// ──────────────────────────────────────────────
// removeTicket
// ──────────────────────────────────────────────
describe('removeTicket', () => {
  test('DELETE /api/tickets/:id 호출', async () => {
    mockFetch(null, true, 204)
    await removeTicket(1)
    const [url, init] = lastCall()
    expect(url).toBe('/api/tickets/1')
    expect(init?.method).toBe('DELETE')
  })

  test('void(undefined)를 반환한다', async () => {
    mockFetch(null, true, 204)
    const result = await removeTicket(1)
    expect(result).toBeUndefined()
  })

  test('에러 응답 시 error.message를 throw한다', async () => {
    mockFetch({ error: { code: 'NOT_FOUND', message: '티켓을 찾을 수 없습니다' } }, false, 404)
    await expect(removeTicket(999)).rejects.toThrow('티켓을 찾을 수 없습니다')
  })
})

// ──────────────────────────────────────────────
// reorderTicket
// ──────────────────────────────────────────────
describe('reorderTicket', () => {
  const input: ReorderTicketInput = { ticketId: 1, status: 'TODO', position: 2048 }

  test('PATCH /api/tickets/reorder 호출', async () => {
    mockFetch(MOCK_TICKET)
    await reorderTicket(input)
    const [url, init] = lastCall()
    expect(url).toBe('/api/tickets/reorder')
    expect(init?.method).toBe('PATCH')
  })

  test('요청 body에 ticketId, status, position이 포함된다', async () => {
    mockFetch(MOCK_TICKET)
    await reorderTicket(input)
    expect(lastBody()).toEqual({ ticketId: 1, status: 'TODO', position: 2048 })
  })

  test('수정된 Ticket을 반환한다', async () => {
    mockFetch(MOCK_TICKET)
    const result = await reorderTicket(input)
    expect(result).toEqual(MOCK_TICKET)
  })

  test('에러 응답 시 error.message를 throw한다', async () => {
    mockFetch({ error: { code: 'NOT_FOUND', message: '티켓을 찾을 수 없습니다' } }, false, 404)
    await expect(reorderTicket(input)).rejects.toThrow('티켓을 찾을 수 없습니다')
  })
})

// ──────────────────────────────────────────────
// completeTicket
// ──────────────────────────────────────────────
describe('completeTicket', () => {
  const completedTicket: Ticket = { ...MOCK_TICKET, status: 'DONE', completedAt: '2026-05-23T12:00:00.000Z' }

  test('PATCH /api/tickets/:id/complete 호출', async () => {
    mockFetch(completedTicket)
    await completeTicket(1)
    const [url, init] = lastCall()
    expect(url).toBe('/api/tickets/1/complete')
    expect(init?.method).toBe('PATCH')
  })

  test('완료 처리된 Ticket을 반환한다', async () => {
    mockFetch(completedTicket)
    const result = await completeTicket(1)
    expect(result).toEqual(completedTicket)
  })

  test('에러 응답 시 error.message를 throw한다', async () => {
    mockFetch({ error: { code: 'NOT_FOUND', message: '티켓을 찾을 수 없습니다' } }, false, 404)
    await expect(completeTicket(999)).rejects.toThrow('티켓을 찾을 수 없습니다')
  })
})
