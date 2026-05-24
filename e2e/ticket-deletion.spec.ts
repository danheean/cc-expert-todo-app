import { test, expect } from '@playwright/test'
import { cleanupAllTickets, createTicketViaAPI, getBoardState } from './fixtures'

test.describe('티켓 삭제', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('.board-root')).toBeVisible()
  })

  test.afterEach(async ({ page }) => {
    await cleanupAllTickets(page)
  })

  test('티켓 클릭 → "삭제" → 확인 다이얼로그 → "확인" → 티켓 사라짐', async ({ page }) => {
    const ticketId = await createTicketViaAPI(page, { title: '삭제될 티켓' })

    await page.locator('[aria-label*="티켓: 삭제될 티켓"]').click()
    const modal = page.locator('[role="dialog"]')
    await expect(modal).toBeVisible()

    await page.locator('button:has-text("삭제")').click()

    // alertdialog 열림
    const confirmDialog = page.locator('[role="alertdialog"]')
    await expect(confirmDialog).toBeVisible()
    await expect(confirmDialog).toContainText('정말 삭제하시겠습니까?')

    await confirmDialog.locator('button:has-text("확인")').click()

    await expect(confirmDialog).not.toBeVisible({ timeout: 5000 })
    await expect(modal).not.toBeVisible({ timeout: 5000 })
    await expect(page.locator('[aria-label*="티켓: 삭제될 티켓"]')).not.toBeVisible()

    const board = await getBoardState(page)
    const allTickets = [...board.BACKLOG, ...board.TODO, ...board.IN_PROGRESS, ...board.DONE]
    expect(allTickets.some((t: { id: number }) => t.id === ticketId)).toBe(false)
  })

  test('삭제 다이얼로그에서 "취소" → 티켓 유지', async ({ page }) => {
    const ticketId = await createTicketViaAPI(page, { title: '삭제 안 될 티켓' })

    await page.locator('[aria-label*="티켓: 삭제 안 될 티켓"]').click()
    await page.locator('button:has-text("삭제")').click()

    const confirmDialog = page.locator('[role="alertdialog"]')
    await expect(confirmDialog).toBeVisible()

    await confirmDialog.locator('button:has-text("취소")').click()

    await expect(confirmDialog).not.toBeVisible({ timeout: 2000 })

    // 메인 모달과 티켓 카드는 유지
    const card = page.locator('[aria-label*="티켓: 삭제 안 될 티켓"]')
    await expect(card).toBeVisible()

    const board = await getBoardState(page)
    const allTickets = [...board.BACKLOG, ...board.TODO, ...board.IN_PROGRESS, ...board.DONE]
    expect(allTickets.some((t: { id: number }) => t.id === ticketId)).toBe(true)
  })
})
