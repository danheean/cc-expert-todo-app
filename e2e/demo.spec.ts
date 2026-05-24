/**
 * 시연용 데모 시나리오 (2026-05-24 기준)
 *
 * beforeAll: 5개 시드 티켓 생성 (일정 초과 3개 포함)
 *
 * 1️⃣  보드 초기 상태  — 5개 카드 + 일정 초과 배지 확인
 * 2️⃣  새 티켓 생성    — UI로 폼 작성 후 생성
 * 3️⃣  상세 조회       — 카드 클릭 → 모달 → 날짜 확인
 * 4️⃣  티켓 수정       — 편집 → 제목 변경 → 저장
 * 5️⃣  드래그앤드롭    — BACKLOG→TODO, BACKLOG→IN_PROGRESS → 일정 초과 필터 확인
 * 6️⃣  티켓 삭제       — 삭제 → 확인 다이얼로그 → 카드 사라짐
 */

import { test, expect } from '@playwright/test'
import { DEMO_TICKETS, DEMO_DUE_DATES, dndDragTo, waitForColumnCount } from './fixtures'

test.describe.serial('🎬 Tika 기능 시연', () => {
  // ── 시드 생성 (request context — slowMo 영향 없음) ──
  test.beforeAll(async ({ request }) => {
    // 기존 데이터 전체 정리
    const res = await request.get('/api/tickets')
    const board = await res.json()
    const all = [...board.BACKLOG, ...board.TODO, ...board.IN_PROGRESS, ...board.DONE]
    for (const t of all) await request.delete(`/api/tickets/${t.id}`)

    // Step 1: 5개 시드 생성 (dueDate 없이 — createSchema 과거날짜 거부 우회)
    const ids: number[] = []
    for (const data of DEMO_TICKETS) {
      const res = await request.post('/api/tickets', { data })
      const ticket = await res.json()
      ids.push(ticket.id)
    }

    // Step 2: PATCH로 dueDate 설정 (updateSchema는 과거 날짜 허용)
    for (let i = 0; i < ids.length; i++) {
      await request.patch(`/api/tickets/${ids[i]}`, {
        data: { dueDate: DEMO_DUE_DATES[i] },
      })
    }
  })

  // ── 사후 정리 ──
  test.afterAll(async ({ request }) => {
    const res = await request.get('/api/tickets')
    const board = await res.json()
    const all = [...board.BACKLOG, ...board.TODO, ...board.IN_PROGRESS, ...board.DONE]
    for (const t of all) await request.delete(`/api/tickets/${t.id}`)
  })

  // ─────────────────────────────────────────────────────
  // 1️⃣ 보드 초기 상태
  // ─────────────────────────────────────────────────────
  test('1️⃣  보드 초기 상태 — 5개 카드 + 일정 초과 배지', async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('.board-root')).toBeVisible()

    // BACKLOG에 5개 카드 표시
    await expect(
      page.locator('[data-testid="column-BACKLOG"] [aria-label*="티켓: "]')
    ).toHaveCount(5, { timeout: 8000 })

    // 일정 초과 배지 3개 (data-overdue="true")
    await expect(
      page.locator('[data-testid="column-BACKLOG"] [data-overdue="true"]')
    ).toHaveCount(3)
  })

  // ─────────────────────────────────────────────────────
  // 2️⃣ 새 티켓 UI 생성
  // ─────────────────────────────────────────────────────
  test('2️⃣  새 티켓 UI 생성', async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('.board-root')).toBeVisible()

    await page.locator('text=+ 새 업무').click()

    const modal = page.locator('[role="dialog"]')
    await expect(modal).toBeVisible()

    await page.fill('#title', '코드 리뷰 자동화')
    await page.fill('#description', 'GitHub Actions로 PR 코드 리뷰 자동화 구축')
    await page.selectOption('#priority', 'MEDIUM')

    await page.locator('button:has-text("생성")').click()
    await expect(modal).not.toBeVisible({ timeout: 8000 })

    // 새 카드 BACKLOG에 표시
    await expect(page.locator('[aria-label*="티켓: 코드 리뷰 자동화"]')).toBeVisible()

    // BACKLOG 총 6개
    await expect(
      page.locator('[data-testid="column-BACKLOG"] [aria-label*="티켓: "]')
    ).toHaveCount(6)
  })

  // ─────────────────────────────────────────────────────
  // 3️⃣ 티켓 상세 조회
  // ─────────────────────────────────────────────────────
  test('3️⃣  티켓 상세 조회', async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('.board-root')).toBeVisible()

    // "신규 기능 기획" 클릭
    await page.locator('[aria-label*="티켓: 신규 기능 기획"]').click()

    const modal = page.locator('[role="dialog"]')
    await expect(modal).toBeVisible()
    await expect(modal.locator('.modal__title')).toContainText('신규 기능 기획')

    // 생성일 있음, 시작일/완료일 없음
    const createdAt = page.locator('[data-testid="detail-createdAt"]')
    await expect(createdAt).not.toHaveText('-')

    await expect(page.locator('[data-testid="detail-startedAt"]')).toHaveText('-')
    await expect(page.locator('[data-testid="detail-completedAt"]')).toHaveText('-')

    // ESC로 닫기
    await page.keyboard.press('Escape')
    await expect(modal).not.toBeVisible()
  })

  // ─────────────────────────────────────────────────────
  // 4️⃣ 티켓 수정
  // ─────────────────────────────────────────────────────
  test('4️⃣  티켓 수정 — 제목 변경', async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('.board-root')).toBeVisible()

    await page.locator('[aria-label*="티켓: 신규 기능 기획"]').click()

    const modal = page.locator('[role="dialog"]')
    await expect(modal).toBeVisible()

    await page.locator('button:has-text("편집")').click()

    const titleInput = page.locator('#title')
    await expect(titleInput).toHaveValue('신규 기능 기획')
    await titleInput.clear()
    await titleInput.fill('알림 시스템 기획 v2')

    await page.locator('button:has-text("저장")').click()
    await expect(modal).not.toBeVisible({ timeout: 8000 })

    // 수정된 제목 표시
    await expect(page.locator('[aria-label*="티켓: 알림 시스템 기획 v2"]')).toBeVisible()
  })

  // ─────────────────────────────────────────────────────
  // 5️⃣ 드래그앤드롭 + 일정 초과 필터
  // ─────────────────────────────────────────────────────
  test('5️⃣  드래그앤드롭 + 일정 초과 필터', async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('.board-root')).toBeVisible()

    // "디자인 시스템 구축"(초과) → TODO
    await dndDragTo(
      page.locator('[aria-label*="티켓: 디자인 시스템 구축"]'),
      page.locator('[data-testid="column-TODO"]')
    )
    await waitForColumnCount(page, 'TODO', 1)

    // "성능 최적화 작업"(미래) → IN_PROGRESS
    await dndDragTo(
      page.locator('[aria-label*="티켓: 성능 최적화 작업"]'),
      page.locator('[data-testid="column-IN_PROGRESS"]')
    )
    await waitForColumnCount(page, 'IN_PROGRESS', 1)

    // ── 일정 초과 필터 클릭 ──
    // 필터 카운트 배지 확인 (1 — 디자인 시스템 구축만 초과 + 비DONE)
    const overdueBtn = page.locator('button:has-text("일정 초과")')
    await expect(overdueBtn.locator('.filter-btn__count')).toHaveText('1')

    await overdueBtn.click()
    await expect(overdueBtn).toHaveClass(/filter-btn--active/)

    // TODO: "디자인 시스템 구축"(초과) 1개만 남음
    await expect(
      page.locator('[data-testid="column-TODO"] [aria-label*="티켓: "]')
    ).toHaveCount(1)

    // IN_PROGRESS: "성능 최적화 작업"(미래) 사라짐
    await expect(
      page.locator('[data-testid="column-IN_PROGRESS"] [aria-label*="티켓: "]')
    ).toHaveCount(0)

    // 필터 해제 → 원복
    await overdueBtn.click()
    await expect(page.locator('[data-testid="column-TODO"] [aria-label*="티켓: "]')).toHaveCount(1)
    await expect(page.locator('[data-testid="column-IN_PROGRESS"] [aria-label*="티켓: "]')).toHaveCount(1)
  })

  // ─────────────────────────────────────────────────────
  // 6️⃣ 티켓 삭제
  // ─────────────────────────────────────────────────────
  test('6️⃣  티켓 삭제', async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('.board-root')).toBeVisible()

    // "버그 수정 #42" 클릭 (BACKLOG에 있음)
    await page.locator('[aria-label*="티켓: 버그 수정 #42"]').click()

    const modal = page.locator('[role="dialog"]')
    await expect(modal).toBeVisible()

    await page.locator('button:has-text("삭제")').click()

    const confirmDialog = page.locator('[role="alertdialog"]')
    await expect(confirmDialog).toBeVisible()
    await expect(confirmDialog).toContainText('정말 삭제하시겠습니까?')

    await confirmDialog.locator('button:has-text("확인")').click()

    await expect(confirmDialog).not.toBeVisible({ timeout: 8000 })
    await expect(modal).not.toBeVisible({ timeout: 8000 })
    await expect(page.locator('[aria-label*="티켓: 버그 수정 #42"]')).not.toBeVisible()
  })
})
