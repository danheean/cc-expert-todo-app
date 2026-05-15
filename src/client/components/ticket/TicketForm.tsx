'use client'

import { useState } from 'react'
import type { CreateTicketInput } from '@/shared/validations/ticket'
import type { Ticket } from '@/shared/types'

interface TicketFormProps {
  initialData?: Partial<Ticket>
  onSubmit: (data: CreateTicketInput) => void
  isLoading?: boolean
}

export default function TicketForm({ initialData, onSubmit, isLoading }: TicketFormProps) {
  const [title, setTitle] = useState(initialData?.title ?? '')
  const [description, setDescription] = useState(initialData?.description ?? '')
  const [priority, setPriority] = useState<'LOW' | 'MEDIUM' | 'HIGH'>(initialData?.priority ?? 'MEDIUM')
  const [plannedStartDate, setPlannedStartDate] = useState(initialData?.plannedStartDate ?? '')
  const [dueDate, setDueDate] = useState(initialData?.dueDate ?? '')
  const [error, setError] = useState('')

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')

    if (!title.trim()) {
      setError('제목을 입력해주세요')
      return
    }

    const today = new Date().toISOString().split('T')[0]
    if (dueDate && dueDate < today) {
      setError('종료예정일은 오늘 이후 날짜를 선택해주세요')
      return
    }

    onSubmit({ title, description: description || undefined, priority, plannedStartDate: plannedStartDate || undefined, dueDate: dueDate || undefined })
  }

  return (
    <form onSubmit={handleSubmit}>
      <div>
        <label htmlFor="title">제목</label>
        <input id="title" value={title} onChange={(e) => setTitle(e.target.value)} />
      </div>
      <div>
        <label htmlFor="description">설명</label>
        <textarea id="description" value={description} onChange={(e) => setDescription(e.target.value)} />
      </div>
      <div>
        <label htmlFor="priority">우선순위</label>
        <select id="priority" value={priority} onChange={(e) => setPriority(e.target.value as 'LOW' | 'MEDIUM' | 'HIGH')}>
          <option value="LOW">LOW</option>
          <option value="MEDIUM">MEDIUM</option>
          <option value="HIGH">HIGH</option>
        </select>
      </div>
      <div>
        <label htmlFor="plannedStartDate">시작예정일</label>
        <input type="date" id="plannedStartDate" value={plannedStartDate} onChange={(e) => setPlannedStartDate(e.target.value)} />
      </div>
      <div>
        <label htmlFor="dueDate">종료예정일</label>
        <input type="date" id="dueDate" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
      </div>
      {error && <p role="alert">{error}</p>}
      <button type="submit" disabled={isLoading}>
        {isLoading ? '저장 중...' : '생성'}
      </button>
    </form>
  )
}
