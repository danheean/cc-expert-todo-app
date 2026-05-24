/**
 * @jest-environment node
 */
// TC-API-002: GET /api/tickets — 보드 조회 | 참조: docs/TEST_CASES.md

jest.mock('../../src/server/services/ticketService', () => ({ getBoard: jest.fn() }), { virtual: true })

import { GET } from '../../app/api/tickets/route'

const NOW_ISO = '2026-05-15T09:00:00.000Z'

function makeTicket(overrides: Record<string, unknown> = {}) {
  return {
    id: 1, title: '테스트', description: null, status: 'BACKLOG',
    priority: 'MEDIUM', position: 0, plannedStartDate: null, dueDate: null,
    startedAt: null, completedAt: null, createdAt: NOW_ISO, updatedAt: NOW_ISO,
    isOverdue: false, ...overrides,
  }
}

// 라우트는 board를 직접 반환 (body = { BACKLOG, TODO, IN_PROGRESS, DONE })
const EMPTY_BOARD_SERVICE = { board: { BACKLOG: [], TODO: [], IN_PROGRESS: [], DONE: [] }, total: 0 }

describe('TC-API-002: GET /api/tickets — 보드 조회', () => {
  let getBoard: jest.Mock

  beforeEach(() => {
    getBoard = jest.requireMock('../../src/server/services/ticketService').getBoard
    getBoard.mockReset()
  })

  test('002-1: 빈 보드 조회 → 200, 4개 빈 배열', async () => {
    getBoard.mockResolvedValue(EMPTY_BOARD_SERVICE)
    const res = await GET()
    const body = await res.json()

    expect(res.status).toBe(200)
    expect(body.BACKLOG).toEqual([])
    expect(body.TODO).toEqual([])
    expect(body.IN_PROGRESS).toEqual([])
    expect(body.DONE).toEqual([])
  })

  test('002-2: 데이터 있는 보드 → 상태별 그룹화', async () => {
    getBoard.mockResolvedValue({
      board: {
        BACKLOG: [makeTicket({ id: 1, status: 'BACKLOG' })],
        TODO: [makeTicket({ id: 2, status: 'TODO' })],
        IN_PROGRESS: [],
        DONE: [],
      },
      total: 2,
    })
    const res = await GET()
    const body = await res.json()

    expect(res.status).toBe(200)
    expect(body.BACKLOG).toHaveLength(1)
    expect(body.TODO).toHaveLength(1)
    expect(body.BACKLOG[0].status).toBe('BACKLOG')
    expect(body.TODO[0].status).toBe('TODO')
  })

  test('002-3: 칼럼 내 정렬 — position 오름차순 (서비스에서 보장)', async () => {
    const t1 = makeTicket({ id: 1, position: -1024 })
    const t2 = makeTicket({ id: 2, position: 0 })
    getBoard.mockResolvedValue({ board: { BACKLOG: [t1, t2], TODO: [], IN_PROGRESS: [], DONE: [] }, total: 2 })

    const res = await GET()
    const body = await res.json()

    expect(body.BACKLOG[0].position).toBeLessThan(body.BACKLOG[1].position)
  })

  test('002-4: 보드 칼럼 구조 → 4개 칼럼 키 존재', async () => {
    getBoard.mockResolvedValue({
      board: { BACKLOG: [makeTicket()], TODO: [makeTicket({ id: 2 })], IN_PROGRESS: [], DONE: [] },
      total: 2,
    })
    const res = await GET()
    const body = await res.json()

    expect(body).toHaveProperty('BACKLOG')
    expect(body).toHaveProperty('TODO')
    expect(body).toHaveProperty('IN_PROGRESS')
    expect(body).toHaveProperty('DONE')
  })

  test('002-5: Done 24시간 이내 티켓 → Done 칼럼에 포함 (서비스에서 필터링)', async () => {
    const donTicket = makeTicket({ id: 3, status: 'DONE', completedAt: NOW_ISO, isOverdue: false })
    getBoard.mockResolvedValue({ board: { BACKLOG: [], TODO: [], IN_PROGRESS: [], DONE: [donTicket] }, total: 1 })

    const res = await GET()
    const body = await res.json()

    expect(body.DONE).toHaveLength(1)
  })

  test('002-6: Done 24시간 초과 티켓 → Done 칼럼에서 제외 (서비스에서 필터링)', async () => {
    getBoard.mockResolvedValue(EMPTY_BOARD_SERVICE)

    const res = await GET()
    const body = await res.json()

    expect(body.DONE).toHaveLength(0)
  })

  test('002-7: isOverdue 파생 필드 → 각 티켓에 boolean 포함', async () => {
    getBoard.mockResolvedValue({
      board: {
        BACKLOG: [makeTicket({ isOverdue: true, dueDate: '2020-01-01' })],
        TODO: [], IN_PROGRESS: [], DONE: [],
      },
      total: 1,
    })
    const res = await GET()
    const body = await res.json()

    expect(typeof body.BACKLOG[0].isOverdue).toBe('boolean')
    expect(body.BACKLOG[0].isOverdue).toBe(true)
  })

  test('002-8: 모든 날짜 필드 포함', async () => {
    const ticket = makeTicket({
      plannedStartDate: '2026-06-01', dueDate: '2026-12-31',
      startedAt: NOW_ISO, completedAt: null,
    })
    getBoard.mockResolvedValue({ board: { BACKLOG: [ticket], TODO: [], IN_PROGRESS: [], DONE: [] }, total: 1 })

    const res = await GET()
    const body = await res.json()
    const t = body.BACKLOG[0]

    expect(t.plannedStartDate).toBe('2026-06-01')
    expect(t.dueDate).toBe('2026-12-31')
    expect(t.startedAt).toBe(NOW_ISO)
    expect(t).toHaveProperty('completedAt')
  })
})
