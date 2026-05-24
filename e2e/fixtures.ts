import { Page, Locator, expect } from '@playwright/test'

// ──────────────────────────────────────────────
// 시연용 시드 데이터 (2026-05-24 기준)
// ──────────────────────────────────────────────
// 생성 시 dueDate 검증 우회: POST에서는 dueDate 제외, 생성 후 PATCH로 설정
export const DEMO_TICKETS = [
  { title: '디자인 시스템 구축', description: 'UI 컴포넌트 라이브러리 정리 및 토큰 체계 수립', priority: 'HIGH' },
  { title: 'API 문서 작성',      description: 'Swagger 기반 REST API 명세 작성',              priority: 'MEDIUM' },
  { title: '성능 최적화 작업',   description: 'Lighthouse 점수 90점 이상 달성',               priority: 'HIGH' },
  { title: '버그 수정 #42',      description: '모바일 Safari에서 드래그 이슈 해결',            priority: 'LOW' },
  { title: '신규 기능 기획',     description: '알림 시스템 PRD 작성',                         priority: 'MEDIUM' },
]

// updateTicketSchema는 과거 날짜를 허용하므로 PATCH로 설정 가능 (2026-05-24 기준)
export const DEMO_DUE_DATES = [
  '2026-05-10',  // 일정 초과 ✅
  '2026-05-18',  // 일정 초과 ✅
  '2026-06-15',  // 미래 ❌
  '2026-05-22',  // 일정 초과 ✅
  '2026-06-30',  // 미래 ❌
]

export async function cleanupAllTickets(page: Page) {
  const res = await page.request.get('/api/tickets')
  if (!res.ok()) return
  const board = await res.json()
  const all = [...board.BACKLOG, ...board.TODO, ...board.IN_PROGRESS, ...board.DONE]
  for (const t of all) {
    await page.request.delete(`/api/tickets/${t.id}`)
  }
}

export async function createTicketViaAPI(
  page: Page,
  data: { title: string; description?: string; priority?: string }
): Promise<number> {
  const res = await page.request.post('/api/tickets', { data })
  if (!res.ok()) throw new Error(`Create failed: ${res.status()}`)
  const ticket = await res.json()
  await page.reload()
  await expect(page.locator(`[aria-label*="티켓: ${data.title}"]`)).toBeVisible({ timeout: 5000 })
  return ticket.id
}

export async function getBoardState(page: Page) {
  const res = await page.request.get('/api/tickets')
  return res.json()
}

export async function waitForColumnCount(
  page: Page,
  status: 'BACKLOG' | 'TODO' | 'IN_PROGRESS' | 'DONE',
  count: number
) {
  await expect(
    page.locator(`[data-testid="column-${status}"] [aria-label*="티켓: "]`)
  ).toHaveCount(count, { timeout: 7000 })
}

/**
 * @dnd-kit은 PointerSensor를 사용하므로 HTML5 dragTo()가 아닌
 * 저수준 포인터 이벤트로 드래그를 시뮬레이션합니다.
 * activationConstraint: { distance: 5 } 충족을 위해 최소 5px 이동 선행 후 대상으로 이동.
 */
export async function dndDragTo(source: Locator, target: Locator) {
  const srcBox = await source.boundingBox()
  const tgtBox = await target.boundingBox()
  if (!srcBox || !tgtBox) throw new Error('Could not get bounding boxes for drag')

  const sx = srcBox.x + srcBox.width / 2
  const sy = srcBox.y + srcBox.height / 2
  const tx = tgtBox.x + tgtBox.width / 2
  const ty = tgtBox.y + tgtBox.height / 2

  const page = await source.page()
  await page.mouse.move(sx, sy)
  await page.mouse.down()
  // 활성화 제약(5px) 충족을 위해 약간 이동
  await page.mouse.move(sx, sy + 10, { steps: 5 })
  // 대상으로 이동
  await page.mouse.move(tx, ty, { steps: 30 })
  await page.mouse.up()
  // API 호출 및 DOM 갱신 대기
  await page.waitForTimeout(500)
}
