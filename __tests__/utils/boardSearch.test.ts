import { applySearch } from '@/client/utils/boardSearch'
import type { BoardData, Ticket } from '@/shared/types'

const makeTicket = (
  id: number,
  title: string,
  description: string | null = null,
): Ticket => ({
  id,
  title,
  description,
  status: 'TODO',
  priority: 'MEDIUM',
  position: id * 1024,
  plannedStartDate: null,
  dueDate: null,
  startedAt: null,
  completedAt: null,
  createdAt: '2026-01-01T00:00:00Z',
  updatedAt: '2026-01-01T00:00:00Z',
  isOverdue: false,
})

const BOARD: BoardData = {
  BACKLOG: [makeTicket(1, '회원가입 페이지 구현'), makeTicket(2, '로그인 API 연동')],
  TODO: [makeTicket(3, 'UI 디자인 시안', '피그마 링크 참고')],
  IN_PROGRESS: [makeTicket(4, '결제 모듈 개발', null)],
  DONE: [makeTicket(5, '배포 스크립트 작성')],
}

describe('applySearch', () => {
  test('검색어가 빈 문자열이면 board 원본을 그대로 반환한다', () => {
    expect(applySearch(BOARD, '')).toBe(BOARD)
  })

  test('공백만 있는 검색어도 board 원본을 그대로 반환한다', () => {
    expect(applySearch(BOARD, '   ')).toBe(BOARD)
  })

  test('제목에 포함된 검색어로 필터링한다', () => {
    const result = applySearch(BOARD, '로그인')
    expect(result.BACKLOG).toHaveLength(1)
    expect(result.BACKLOG[0].title).toBe('로그인 API 연동')
    expect(result.TODO).toHaveLength(0)
    expect(result.IN_PROGRESS).toHaveLength(0)
    expect(result.DONE).toHaveLength(0)
  })

  test('영문 검색어는 대소문자를 구분하지 않는다', () => {
    const board: BoardData = {
      BACKLOG: [],
      TODO: [makeTicket(10, 'Login Page'), makeTicket(11, '회원가입')],
      IN_PROGRESS: [],
      DONE: [],
    }
    const result = applySearch(board, 'login')
    expect(result.TODO).toHaveLength(1)
    expect(result.TODO[0].title).toBe('Login Page')
  })

  test('description에 포함된 검색어로 필터링한다', () => {
    const result = applySearch(BOARD, '피그마')
    expect(result.TODO).toHaveLength(1)
    expect(result.TODO[0].title).toBe('UI 디자인 시안')
    expect(result.BACKLOG).toHaveLength(0)
  })

  test('description이 null인 티켓은 title로만 매칭한다', () => {
    const result = applySearch(BOARD, '결제')
    expect(result.IN_PROGRESS).toHaveLength(1)
    expect(result.IN_PROGRESS[0].title).toBe('결제 모듈 개발')
  })

  test('매칭되는 티켓이 없으면 모든 칼럼이 빈 배열이다', () => {
    const result = applySearch(BOARD, '존재하지않는검색어')
    expect(result.BACKLOG).toHaveLength(0)
    expect(result.TODO).toHaveLength(0)
    expect(result.IN_PROGRESS).toHaveLength(0)
    expect(result.DONE).toHaveLength(0)
  })

  test('여러 칼럼에 걸쳐 매칭된 티켓을 반환한다', () => {
    const board: BoardData = {
      BACKLOG: [makeTicket(1, '리팩토링 작업')],
      TODO: [makeTicket(2, 'API 리팩토링')],
      IN_PROGRESS: [makeTicket(3, '컴포넌트 분리')],
      DONE: [makeTicket(4, '리팩토링 완료')],
    }
    const result = applySearch(board, '리팩토링')
    expect(result.BACKLOG).toHaveLength(1)
    expect(result.TODO).toHaveLength(1)
    expect(result.IN_PROGRESS).toHaveLength(0)
    expect(result.DONE).toHaveLength(1)
  })
})
