import type { BoardData, Ticket } from '@/shared/types'

export function applySearch(board: BoardData, query: string): BoardData {
  const q = query.trim().toLowerCase()
  if (!q) return board

  const match = (t: Ticket): boolean =>
    t.title.toLowerCase().includes(q) ||
    (t.description?.toLowerCase().includes(q) ?? false)

  return {
    BACKLOG: board.BACKLOG.filter(match),
    TODO: board.TODO.filter(match),
    IN_PROGRESS: board.IN_PROGRESS.filter(match),
    DONE: board.DONE.filter(match),
  }
}
