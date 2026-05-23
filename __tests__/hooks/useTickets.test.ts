// TC useTickets | 참조: docs/FRONTEND_TASKS.md §2-B
import { renderHook, act } from '@testing-library/react'
import { useTickets } from '@/client/hooks/useTickets'
import * as ticketApi from '@/client/api/ticketApi'
import type { Ticket, BoardData } from '@/shared/types'

jest.mock('@/client/api/ticketApi')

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

const EMPTY_BOARD: BoardData = { BACKLOG: [], TODO: [], IN_PROGRESS: [], DONE: [] }
const REFRESHED_BOARD: BoardData = { BACKLOG: [MOCK_TICKET], TODO: [], IN_PROGRESS: [], DONE: [] }

// ──────────────────────────────────────────────
// Helpers
// ──────────────────────────────────────────────
const api = {
  getBoard: ticketApi.getBoard as jest.Mock,
  createTicket: ticketApi.createTicket as jest.Mock,
  updateTicket: ticketApi.updateTicket as jest.Mock,
  removeTicket: ticketApi.removeTicket as jest.Mock,
  reorderTicket: ticketApi.reorderTicket as jest.Mock,
  completeTicket: ticketApi.completeTicket as jest.Mock,
}

beforeEach(() => {
  jest.resetAllMocks()
  api.getBoard.mockResolvedValue(REFRESHED_BOARD)
})

// ──────────────────────────────────────────────
// 1. 초기 상태
// ──────────────────────────────────────────────
test('initialData로 board가 초기화되고 isLoading=false, error=null이다', () => {
  const { result } = renderHook(() => useTickets(EMPTY_BOARD))
  expect(result.current.board).toEqual(EMPTY_BOARD)
  expect(result.current.isLoading).toBe(false)
  expect(result.current.error).toBeNull()
})

// ──────────────────────────────────────────────
// 2. create
// ──────────────────────────────────────────────
test('create: createTicket을 호출하고 getBoard로 board를 갱신한다', async () => {
  api.createTicket.mockResolvedValue(MOCK_TICKET)
  const { result } = renderHook(() => useTickets(EMPTY_BOARD))

  await act(async () => {
    await result.current.create({ title: '새 티켓' })
  })

  expect(api.createTicket).toHaveBeenCalledWith({ title: '새 티켓' })
  expect(api.getBoard).toHaveBeenCalledTimes(1)
  expect(result.current.board).toEqual(REFRESHED_BOARD)
})

// ──────────────────────────────────────────────
// 3. update
// ──────────────────────────────────────────────
test('update: updateTicket(id, data)를 호출하고 board를 갱신한다', async () => {
  api.updateTicket.mockResolvedValue(MOCK_TICKET)
  const { result } = renderHook(() => useTickets(EMPTY_BOARD))

  await act(async () => {
    await result.current.update(1, { title: '수정 제목' })
  })

  expect(api.updateTicket).toHaveBeenCalledWith(1, { title: '수정 제목' })
  expect(api.getBoard).toHaveBeenCalledTimes(1)
  expect(result.current.board).toEqual(REFRESHED_BOARD)
})

// ──────────────────────────────────────────────
// 4. remove
// ──────────────────────────────────────────────
test('remove: removeTicket(id)를 호출하고 board를 갱신한다', async () => {
  api.removeTicket.mockResolvedValue(undefined)
  const { result } = renderHook(() => useTickets(EMPTY_BOARD))

  await act(async () => {
    await result.current.remove(1)
  })

  expect(api.removeTicket).toHaveBeenCalledWith(1)
  expect(api.getBoard).toHaveBeenCalledTimes(1)
  expect(result.current.board).toEqual(REFRESHED_BOARD)
})

// ──────────────────────────────────────────────
// 5. reorder
// ──────────────────────────────────────────────
test('reorder: reorderTicket({ ticketId, status, position })을 호출하고 board를 갱신한다', async () => {
  api.reorderTicket.mockResolvedValue(MOCK_TICKET)
  const { result } = renderHook(() => useTickets(EMPTY_BOARD))

  await act(async () => {
    await result.current.reorder(1, 'TODO', 2048)
  })

  expect(api.reorderTicket).toHaveBeenCalledWith({ ticketId: 1, status: 'TODO', position: 2048 })
  expect(api.getBoard).toHaveBeenCalledTimes(1)
  expect(result.current.board).toEqual(REFRESHED_BOARD)
})

// ──────────────────────────────────────────────
// 6. complete
// ──────────────────────────────────────────────
test('complete: completeTicket(id)를 호출하고 board를 갱신한다', async () => {
  api.completeTicket.mockResolvedValue({ ...MOCK_TICKET, status: 'DONE' })
  const { result } = renderHook(() => useTickets(EMPTY_BOARD))

  await act(async () => {
    await result.current.complete(1)
  })

  expect(api.completeTicket).toHaveBeenCalledWith(1)
  expect(api.getBoard).toHaveBeenCalledTimes(1)
  expect(result.current.board).toEqual(REFRESHED_BOARD)
})

// ──────────────────────────────────────────────
// 7. 에러 처리
// ──────────────────────────────────────────────
test('API 실패 시 error에 메시지가 설정되고 board는 변경되지 않는다', async () => {
  api.createTicket.mockRejectedValue(new Error('서버 오류'))
  const { result } = renderHook(() => useTickets(EMPTY_BOARD))

  await act(async () => {
    await result.current.create({ title: '실패 티켓' })
  })

  expect(result.current.error).toBe('서버 오류')
  expect(result.current.board).toEqual(EMPTY_BOARD)
})

test('성공 시 이전 error가 초기화된다', async () => {
  api.createTicket.mockRejectedValueOnce(new Error('첫 번째 오류'))
  api.createTicket.mockResolvedValueOnce(MOCK_TICKET)
  const { result } = renderHook(() => useTickets(EMPTY_BOARD))

  await act(async () => { await result.current.create({ title: '실패' }) })
  expect(result.current.error).toBe('첫 번째 오류')

  await act(async () => { await result.current.create({ title: '성공' }) })
  expect(result.current.error).toBeNull()
})

// ──────────────────────────────────────────────
// 8. isLoading
// ──────────────────────────────────────────────
test('API 호출 중 isLoading=true, 완료 후 isLoading=false', async () => {
  let resolveCreate!: (v: Ticket) => void
  api.createTicket.mockReturnValue(new Promise<Ticket>(res => { resolveCreate = res }))

  const { result } = renderHook(() => useTickets(EMPTY_BOARD))

  act(() => {
    void result.current.create({ title: '로딩 테스트' })
  })
  expect(result.current.isLoading).toBe(true)

  await act(async () => {
    resolveCreate(MOCK_TICKET)
  })
  expect(result.current.isLoading).toBe(false)
})
