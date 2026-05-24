import { test, expect } from '@playwright/test'
import { cleanupAllTickets, createTicketViaAPI, getBoardState } from './fixtures'

test.describe('티켓 수정', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('.board-root')).toBeVisible()
  })

  test.afterEach(async ({ page }) => {
    await cleanupAllTickets(page)
  })

  test('티켓 클릭 → "편집" → 제목 변경 → "저장" → 제목 갱신', async ({ page }) => {
    const ticketId = await createTicketViaAPI(page, { title: '원래 제목' })

    await page.locator('[aria-label*="티켓: 원래 제목"]').click()
    const modal = page.locator('[role="dialog"]')
    await expect(modal).toBeVisible()

    await page.locator('button:has-text("편집")').click()

    const titleInput = page.locator('#title')
    await expect(titleInput).toBeVisible()
    await expect(titleInput).toHaveValue('원래 제목')

    await titleInput.clear()
    await titleInput.fill('수정된 제목')

    await page.locator('button:has-text("저장")').click()

    await expect(modal).not.toBeVisible({ timeout: 5000 })
    await expect(page.locator('[aria-label*="티켓: 수정된 제목"]')).toBeVisible()

    const board = await getBoardState(page)
    const ticket = board.BACKLOG.find((t: { id: number }) => t.id === ticketId)
    expect(ticket?.title).toBe('수정된 제목')
  })

  test('편집 폼 "취소" → 상세 보기 복귀 (모달 유지)', async ({ page }) => {
    await createTicketViaAPI(page, { title: '취소 테스트 티켓' })

    await page.locator('[aria-label*="티켓: 취소 테스트 티켓"]').click()
    await page.locator('button:has-text("편집")').click()

    await page.locator('#title').fill('변경될 뻔한 제목')
    await page.locator('button:has-text("취소")').click()

    // 모달은 닫히지 않음 — 상세 보기로 복귀
    const modal = page.locator('[role="dialog"]')
    await expect(modal).toBeVisible()

    // 편집 폼이 사라지고 "편집" 버튼이 다시 보임
    await expect(page.locator('button:has-text("편집")')).toBeVisible()

    // 제목은 원본 유지
    await expect(modal.locator('.modal__title')).toContainText('취소 테스트 티켓')
  })

  test('우선순위 변경 → "저장" → 배지 갱신', async ({ page }) => {
    await createTicketViaAPI(page, { title: '우선순위 변경 티켓', priority: 'LOW' })

    await page.locator('[aria-label*="티켓: 우선순위 변경 티켓"]').click()
    await page.locator('button:has-text("편집")').click()

    await page.selectOption('#priority', 'HIGH')
    await page.locator('button:has-text("저장")').click()

    await expect(page.locator('[role="dialog"]')).not.toBeVisible({ timeout: 5000 })

    // 우선순위 배지 "높음" 표시 (PRIORITY_LABELS.HIGH = '높음')
    const card = page.locator('[aria-label*="티켓: 우선순위 변경 티켓"]')
    await expect(card).toContainText('높음')
  })
})
