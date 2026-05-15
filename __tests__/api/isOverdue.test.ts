/**
 * @jest-environment node
 */
// TC-API-008: isOverdue 필드 계산 | 참조: docs/TEST_CASES.md

import { getBoard } from '../../src/server/services/ticketService'

jest.mock('../../src/server/db', () => ({
  db: {
    select: jest.fn(),
  },
}))

import { db } from '../../src/server/db'

const TODAY = new Date().toISOString().split('T')[0]
const PAST = '2020-01-01'
const FUTURE = '2099-12-31'

function mockTickets(tickets: Record<string, unknown>[]) {
  const chain = { from: jest.fn().mockReturnThis(), orderBy: jest.fn().mockResolvedValue(tickets) }
  ;(db.select as jest.Mock).mockReturnValue(chain)
}

function makeTicket(overrides: Record<string, unknown>) {
  return {
    id: 1, title: '테스트', description: null, status: 'BACKLOG',
    priority: 'MEDIUM', position: 0, plannedStartDate: null,
    startedAt: null, completedAt: null,
    createdAt: new Date(), updatedAt: new Date(),
    dueDate: null, ...overrides,
  }
}

describe('TC-API-008: isOverdue 필드 계산', () => {
  test('008-1: dueDate < 오늘, status=TODO → isOverdue = true', async () => {
    mockTickets([makeTicket({ status: 'TODO', dueDate: PAST })])
    const { board } = await getBoard()

    expect(board.TODO[0].isOverdue).toBe(true)
  })

  test('008-2: dueDate < 오늘, status=DONE → isOverdue = false', async () => {
    const completedAt = new Date()
    mockTickets([makeTicket({ status: 'DONE', dueDate: PAST, completedAt })])
    const { board } = await getBoard()

    expect(board.DONE[0].isOverdue).toBe(false)
  })

  test('008-3: dueDate = null → isOverdue = false', async () => {
    mockTickets([makeTicket({ status: 'TODO', dueDate: null })])
    const { board } = await getBoard()

    expect(board.TODO[0].isOverdue).toBe(false)
  })

  test('008-4: 미래 dueDate → isOverdue = false', async () => {
    mockTickets([makeTicket({ status: 'TODO', dueDate: FUTURE })])
    const { board } = await getBoard()

    expect(board.TODO[0].isOverdue).toBe(false)
  })

  test('008-5: 오늘이 dueDate → isOverdue = false (오늘은 초과 아님)', async () => {
    mockTickets([makeTicket({ status: 'TODO', dueDate: TODAY })])
    const { board } = await getBoard()

    expect(board.TODO[0].isOverdue).toBe(false)
  })

  test('008-6: dueDate < 오늘, status=BACKLOG → isOverdue = true', async () => {
    mockTickets([makeTicket({ status: 'BACKLOG', dueDate: PAST })])
    const { board } = await getBoard()

    expect(board.BACKLOG[0].isOverdue).toBe(true)
  })

  test('008-7: dueDate < 오늘, status=IN_PROGRESS → isOverdue = true', async () => {
    mockTickets([makeTicket({ status: 'IN_PROGRESS', dueDate: PAST })])
    const { board } = await getBoard()

    expect(board.IN_PROGRESS[0].isOverdue).toBe(true)
  })
})
