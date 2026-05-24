import { test, expect } from '@playwright/test'
import { cleanupAllTickets, getBoardState } from './fixtures'

test.describe('티켓 작성', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('.board-root')).toBeVisible()
  })

  test.afterEach(async ({ page }) => {
    await cleanupAllTickets(page)
  })

  test('"새 업무" 클릭 → 폼 작성 → "생성" → BACKLOG에 티켓 나타남', async ({ page }) => {
    await page.locator('text=+ 새 업무').click()

    const modal = page.locator('[role="dialog"]')
    await expect(modal).toBeVisible()
    await expect(modal).toContainText('새 업무 만들기')

    await page.fill('#title', 'E2E 생성 테스트')
    await page.fill('#description', '자동화 테스트로 생성된 티켓')
    await page.selectOption('#priority', 'HIGH')

    await page.locator('button:has-text("생성")').click()

    await expect(modal).not.toBeVisible({ timeout: 5000 })

    const card = page.locator('[aria-label*="티켓: E2E 생성 테스트"]')
    await expect(card).toBeVisible()

    const board = await getBoardState(page)
    expect(board.BACKLOG.some((t: { title: string }) => t.title === 'E2E 생성 테스트')).toBe(true)
  })

  test('제목 없이 "생성" 클릭 → 에러 메시지 표시, 모달 유지', async ({ page }) => {
    await page.locator('text=+ 새 업무').click()
    const modal = page.locator('[role="dialog"]')
    await expect(modal).toBeVisible()

    await page.locator('button:has-text("생성")').click()

    await expect(modal).toBeVisible()
    await expect(page.locator('[role="alert"]').first()).toContainText('제목을 입력해주세요')
  })

  test('"취소" 클릭 → 모달 닫힘, 티켓 미생성', async ({ page }) => {
    const initialBoard = await getBoardState(page)
    const initialCount = initialBoard.BACKLOG.length

    await page.locator('text=+ 새 업무').click()
    const modal = page.locator('[role="dialog"]')
    await expect(modal).toBeVisible()

    await page.fill('#title', '취소될 티켓')
    await page.locator('button:has-text("취소")').click()

    await expect(modal).not.toBeVisible({ timeout: 2000 })

    const board = await getBoardState(page)
    expect(board.BACKLOG.length).toBe(initialCount)
  })
})
