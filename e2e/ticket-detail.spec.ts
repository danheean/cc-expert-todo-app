import { test, expect } from '@playwright/test'
import { cleanupAllTickets, createTicketViaAPI } from './fixtures'

test.describe('티켓 상세 조회', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('.board-root')).toBeVisible()
  })

  test.afterEach(async ({ page }) => {
    await cleanupAllTickets(page)
  })

  test('티켓 클릭 → 모달 열림, 제목 표시', async ({ page }) => {
    await createTicketViaAPI(page, { title: '상세 조회 테스트 티켓' })

    await page.locator('[aria-label*="티켓: 상세 조회 테스트 티켓"]').click()

    const modal = page.locator('[role="dialog"]')
    await expect(modal).toBeVisible()
    await expect(modal.locator('.modal__title')).toContainText('상세 조회 테스트 티켓')
  })

  test('상태, 생성일, 시작일, 완료일 필드 표시', async ({ page }) => {
    await createTicketViaAPI(page, { title: '날짜 필드 확인 티켓' })

    await page.locator('[aria-label*="티켓: 날짜 필드 확인 티켓"]').click()
    await expect(page.locator('[role="dialog"]')).toBeVisible()

    // 생성일 — 값이 있어야 함
    const createdAt = page.locator('[data-testid="detail-createdAt"]')
    await expect(createdAt).toBeVisible()
    const createdText = await createdAt.textContent()
    expect(createdText).not.toBe('-')

    // 시작일 — BACKLOG 상태이므로 미설정
    const startedAt = page.locator('[data-testid="detail-startedAt"]')
    await expect(startedAt).toBeVisible()
    await expect(startedAt).toHaveText('-')

    // 완료일 — 미완료이므로 미설정
    const completedAt = page.locator('[data-testid="detail-completedAt"]')
    await expect(completedAt).toBeVisible()
    await expect(completedAt).toHaveText('-')
  })

  test('상태 표시: BACKLOG → "백로그"', async ({ page }) => {
    await createTicketViaAPI(page, { title: '상태 확인 티켓' })

    await page.locator('[aria-label*="티켓: 상태 확인 티켓"]').click()
    await expect(page.locator('[role="dialog"]')).toBeVisible()

    // 상태 행에 "백로그" 텍스트 포함 (COLUMN_LABELS.BACKLOG = '백로그')
    await expect(page.locator('[role="dialog"]')).toContainText('백로그')
  })
})
