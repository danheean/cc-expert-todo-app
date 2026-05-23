import { getBoard } from '@/server/services/ticketService'
import BoardContainer from '@/client/components/board/BoardContainer'
import type { BoardData } from '@/shared/types'

export default async function BoardPage() {
  let initialData: BoardData
  try {
    const { board } = await getBoard()
    // ticketService returns TicketWithOverdue (status: string) — safe cast to BoardData
    initialData = board as unknown as BoardData
  } catch {
    initialData = { BACKLOG: [], TODO: [], IN_PROGRESS: [], DONE: [] }
  }

  return <BoardContainer initialData={initialData} />
}
