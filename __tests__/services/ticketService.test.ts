/**
 * @jest-environment node
 */

import { createTicket } from '../../src/server/services/ticketService'

const mockDb = {
  select: jest.fn(),
  insert: jest.fn(),
}

jest.mock('../../src/server/db', () => ({
  db: {
    select: (...args: unknown[]) => mockDb.select(...args),
    insert: (...args: unknown[]) => mockDb.insert(...args),
  },
}))

const NOW = new Date('2026-05-15T09:00:00.000Z')

const makeTicket = (overrides = {}) => ({
  id: 1,
  title: '테스트 할일',
  description: null,
  status: 'BACKLOG' as const,
  priority: 'MEDIUM' as const,
  position: 0,
  plannedStartDate: null,
  dueDate: null,
  startedAt: null,
  completedAt: null,
  createdAt: NOW,
  updatedAt: NOW,
  ...overrides,
})

function setupSelectChain(minPosition: number | null) {
  const chain = {
    from: jest.fn().mockReturnThis(),
    where: jest.fn().mockResolvedValue([{ minPosition }]),
  }
  mockDb.select.mockReturnValue(chain)
  return chain
}

function setupInsertChain(ticket: ReturnType<typeof makeTicket>) {
  const chain = {
    values: jest.fn().mockReturnThis(),
    returning: jest.fn().mockResolvedValue([ticket]),
  }
  mockDb.insert.mockReturnValue(chain)
  return chain
}

describe('createTicket()', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('US1 — 기본 티켓 생성 (제목만)', () => {
    test('빈 칼럼에 생성하면 position = 0', async () => {
      setupSelectChain(null)
      const inserted = makeTicket({ title: '테스트 할일', position: 0 })
      setupInsertChain(inserted)

      const result = await createTicket({ title: '테스트 할일' })

      expect(result.status).toBe('BACKLOG')
      expect(result.priority).toBe('MEDIUM')
      expect(result.startedAt).toBeNull()
      expect(result.completedAt).toBeNull()

      const insertValues = mockDb.insert.mock.results[0].value.values.mock.calls[0][0]
      expect(insertValues.position).toBe(0)
    })

    test('기존 티켓(position=0) 있으면 position = -1024', async () => {
      setupSelectChain(0)
      const inserted = makeTicket({ position: -1024 })
      setupInsertChain(inserted)

      await createTicket({ title: '테스트 할일' })

      const insertValues = mockDb.insert.mock.results[0].value.values.mock.calls[0][0]
      expect(insertValues.position).toBe(-1024)
    })

    test('status는 항상 BACKLOG', async () => {
      setupSelectChain(null)
      setupInsertChain(makeTicket())

      await createTicket({ title: '테스트 할일' })

      const insertValues = mockDb.insert.mock.results[0].value.values.mock.calls[0][0]
      expect(insertValues.status).toBe('BACKLOG')
    })

    test('priority 미입력 시 기본값 MEDIUM', async () => {
      setupSelectChain(null)
      setupInsertChain(makeTicket({ priority: 'MEDIUM' }))

      await createTicket({ title: '테스트 할일' })

      const insertValues = mockDb.insert.mock.results[0].value.values.mock.calls[0][0]
      expect(insertValues.priority).toBe('MEDIUM')
    })
  })

  describe('US2 — 선택 필드 포함 생성', () => {
    test('description, priority, dueDate가 INSERT에 전달된다', async () => {
      setupSelectChain(null)
      const inserted = makeTicket({
        title: 'API 설계',
        description: '상세 설명',
        priority: 'HIGH',
        dueDate: '2026-12-31',
      })
      setupInsertChain(inserted)

      await createTicket({
        title: 'API 설계',
        description: '상세 설명',
        priority: 'HIGH',
        dueDate: '2026-12-31',
      })

      const insertValues = mockDb.insert.mock.results[0].value.values.mock.calls[0][0]
      expect(insertValues.description).toBe('상세 설명')
      expect(insertValues.priority).toBe('HIGH')
      expect(insertValues.dueDate).toBe('2026-12-31')
    })

    test('description 미입력 시 null로 저장', async () => {
      setupSelectChain(null)
      setupInsertChain(makeTicket({ description: null }))

      await createTicket({ title: '할일' })

      const insertValues = mockDb.insert.mock.results[0].value.values.mock.calls[0][0]
      expect(insertValues.description).toBeNull()
    })
  })
})
