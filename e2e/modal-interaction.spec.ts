import { test, expect } from '@playwright/test'
import { cleanupAllTickets, createTicketViaAPI } from './fixtures'

test.describe('모달 기능', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('.board-root')).toBeVisible()
  })

  test.afterEach(async ({ page }) => {
    await cleanupAllTickets(page)
  })

  test('ESC 키 → 생성 모달 닫힘', async ({ page }) => {
    await page.locator('text=+ 새 업무').click()
    const modal = page.locator('[role="dialog"]')
    await expect(modal).toBeVisible()

    await page.keyboard.press('Escape')

    await expect(modal).not.toBeVisible({ timeout: 2000 })
  })

  test('ESC 키 → 상세 모달 닫힘', async ({ page }) => {
    await createTicketViaAPI(page, { title: 'ESC 테스트 티켓' })

    await page.locator('[aria-label*="티켓: ESC 테스트 티켓"]').click()
    const modal = page.locator('[role="dialog"]')
    await expect(modal).toBeVisible()

    await page.keyboard.press('Escape')

    await expect(modal).not.toBeVisible({ timeout: 2000 })
  })

  test('배경(backdrop) 클릭 → 모달 닫힘', async ({ page }) => {
    await page.locator('text=+ 새 업무').click()
    const modal = page.locator('[role="dialog"]')
    await expect(modal).toBeVisible()

    // backdrop을 클릭 (modal 바깥 영역)
    await page.locator('[data-testid="modal-backdrop"]').click({ position: { x: 10, y: 10 } })

    await expect(modal).not.toBeVisible({ timeout: 2000 })
  })

  test('"취소" 버튼 → 생성 모달 닫힘', async ({ page }) => {
    await page.locator('text=+ 새 업무').click()
    const modal = page.locator('[role="dialog"]')
    await expect(modal).toBeVisible()

    await page.fill('#title', '취소될 내용')
    await page.locator('button:has-text("취소")').click()

    await expect(modal).not.toBeVisible({ timeout: 2000 })
  })

  test('편집 폼 "취소" → 상세 보기로 복귀 (모달은 열린 상태)', async ({ page }) => {
    await createTicketViaAPI(page, { title: '편집 취소 테스트' })

    await page.locator('[aria-label*="티켓: 편집 취소 테스트"]').click()
    await page.locator('button:has-text("편집")').click()

    // 편집 폼 열림 확인
    await expect(page.locator('#title')).toBeVisible()

    await page.locator('button:has-text("취소")').click()

    // 모달은 열려 있음
    const modal = page.locator('[role="dialog"]')
    await expect(modal).toBeVisible()

    // 편집 버튼이 다시 보임 (상세 보기로 복귀)
    await expect(page.locator('button:has-text("편집")')).toBeVisible()
    await expect(page.locator('#title')).not.toBeVisible()
  })

  test('모달 내용이 backdrop 클릭으로 닫히지 않음 (이벤트 전파 차단)', async ({ page }) => {
    await page.locator('text=+ 새 업무').click()
    const modal = page.locator('[role="dialog"]')
    await expect(modal).toBeVisible()

    // 모달 자체를 클릭하면 닫히지 않아야 함
    await modal.click()

    await expect(modal).toBeVisible()
  })
})
