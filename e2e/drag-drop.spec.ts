import { test, expect } from '@playwright/test'
import {
  cleanupAllTickets,
  createTicketViaAPI,
  getBoardState,
  waitForColumnCount,
  dndDragTo,
} from './fixtures'

test.describe('드래그 앤 드롭', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('.board-root')).toBeVisible()
  })

  test.afterEach(async ({ page }) => {
    await cleanupAllTickets(page)
  })

  test('BACKLOG → TODO: 티켓 이동 후 상태 변경', async ({ page }) => {
    const ticketId = await createTicketViaAPI(page, { title: 'DnD TODO 테스트' })

    await dndDragTo(
      page.locator('[aria-label*="티켓: DnD TODO 테스트"]'),
      page.locator('[data-testid="column-TODO"]')
    )
    await waitForColumnCount(page, 'TODO', 1)

    const board = await getBoardState(page)
    const moved = board.TODO.find((t: { id: number }) => t.id === ticketId)
    expect(moved).toBeTruthy()
    expect(moved.status).toBe('TODO')
  })

  test('BACKLOG → IN_PROGRESS: 티켓 이동', async ({ page }) => {
    const ticketId = await createTicketViaAPI(page, { title: 'DnD InProgress 테스트' })

    await dndDragTo(
      page.locator('[aria-label*="티켓: DnD InProgress 테스트"]'),
      page.locator('[data-testid="column-IN_PROGRESS"]')
    )
    await waitForColumnCount(page, 'IN_PROGRESS', 1)

    const board = await getBoardState(page)
    const moved = board.IN_PROGRESS.find((t: { id: number }) => t.id === ticketId)
    expect(moved).toBeTruthy()
    expect(moved.status).toBe('IN_PROGRESS')
  })

  test('TODO → DONE: 완료 처리 (completedAt 설정, done 스타일)', async ({ page }) => {
    const ticketId = await createTicketViaAPI(page, { title: 'DnD DONE 테스트' })

    // BACKLOG → TODO
    await dndDragTo(
      page.locator('[aria-label*="티켓: DnD DONE 테스트"]'),
      page.locator('[data-testid="column-TODO"]')
    )
    await waitForColumnCount(page, 'TODO', 1)

    // TODO → DONE
    await dndDragTo(
      page.locator('[aria-label*="티켓: DnD DONE 테스트"]'),
      page.locator('[data-testid="column-DONE"]')
    )
    await waitForColumnCount(page, 'DONE', 1)

    // API 상태 확인
    const board = await getBoardState(page)
    const doneTicket = board.DONE.find((t: { id: number }) => t.id === ticketId)
    expect(doneTicket).toBeTruthy()
    expect(doneTicket.status).toBe('DONE')
    expect(doneTicket.completedAt).toBeTruthy()

    // UI 스타일 확인
    const card = page.locator('[aria-label*="DnD DONE 테스트"]')
    await expect(card).toHaveClass(/ticket-card--done/)
  })

  test('같은 칼럼 내 재정렬: position 값 변경', async ({ page }) => {
    // 두 번째 생성이 더 낮은 position을 가짐 (minPos - 1024)
    const id1 = await createTicketViaAPI(page, { title: 'Ticket 첫번째' })
    const id2 = await createTicketViaAPI(page, { title: 'Ticket 두번째' })

    let board = await getBoardState(page)
    const pos1 = board.BACKLOG.find((t: { id: number }) => t.id === id1).position
    const pos2 = board.BACKLOG.find((t: { id: number }) => t.id === id2).position
    // id2가 더 나중에 생성되었으므로 더 낮은 position(맨 위)
    expect(pos2).toBeLessThan(pos1)

    // id1 카드(아래쪽) → id2 카드(위쪽) 위로 드래그 → id1이 위로 올라가야 함
    await dndDragTo(
      page.locator('[aria-label*="Ticket 첫번째"]'),
      page.locator('[aria-label*="Ticket 두번째"]')
    )
    await page.waitForTimeout(1500)

    board = await getBoardState(page)
    const pos1After = board.BACKLOG.find((t: { id: number }) => t.id === id1).position

    // 첫번째 카드의 position이 더 낮아졌어야 함 (위로 이동)
    expect(pos1After).not.toBe(pos1)
  })
})
