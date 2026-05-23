'use client'

import { useState } from 'react'
import Button from '@/client/components/ui/Button'
import { createTicketSchema, updateTicketSchema } from '@/shared/validations/ticket'
import type { CreateTicketInput, UpdateTicketInput } from '@/shared/validations/ticket'
import type { Ticket } from '@/shared/types'

interface TicketFormProps {
  mode?: 'create' | 'edit'
  initialData?: Partial<Ticket>
  onSubmit: (data: CreateTicketInput | UpdateTicketInput) => void
  onCancel?: () => void
  isLoading?: boolean
}

interface FieldErrors {
  title?: string
  description?: string
  priority?: string
  plannedStartDate?: string
  dueDate?: string
}

export default function TicketForm({
  mode = 'create',
  initialData,
  onSubmit,
  onCancel,
  isLoading = false,
}: TicketFormProps) {
  const [title, setTitle] = useState(initialData?.title ?? '')
  const [description, setDescription] = useState(initialData?.description ?? '')
  const [priority, setPriority] = useState<'LOW' | 'MEDIUM' | 'HIGH'>(
    initialData?.priority ?? 'MEDIUM'
  )
  const [plannedStartDate, setPlannedStartDate] = useState(
    initialData?.plannedStartDate ?? ''
  )
  const [dueDate, setDueDate] = useState(initialData?.dueDate ?? '')
  const [errors, setErrors] = useState<FieldErrors>({})

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setErrors({})

    const raw = {
      title: title || undefined,
      description: description || undefined,
      priority,
      plannedStartDate: plannedStartDate || undefined,
      dueDate: dueDate || undefined,
    }

    const schema = mode === 'create' ? createTicketSchema : updateTicketSchema
    const result = schema.safeParse(raw)

    if (!result.success) {
      const fieldErrors: FieldErrors = {}
      for (const issue of result.error.issues) {
        const field = issue.path[0] as keyof FieldErrors
        if (field && !fieldErrors[field]) {
          fieldErrors[field] = issue.message
        }
      }
      setErrors(fieldErrors)
      return
    }

    onSubmit(result.data)
  }

  const submitLabel = mode === 'create' ? '생성' : '저장'

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="field">
        <label className="field__label" htmlFor="title">
          제목
        </label>
        <input
          id="title"
          className="field__input"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        {errors.title && (
          <p className="field__error" role="alert">
            {errors.title}
          </p>
        )}
      </div>

      <div className="field">
        <label className="field__label" htmlFor="description">
          설명
        </label>
        <textarea
          id="description"
          className="field__textarea"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
        {errors.description && (
          <p className="field__error" role="alert">
            {errors.description}
          </p>
        )}
      </div>

      <div className="field">
        <label className="field__label" htmlFor="priority">
          우선순위
        </label>
        <select
          id="priority"
          className="field__select"
          value={priority}
          onChange={(e) => setPriority(e.target.value as 'LOW' | 'MEDIUM' | 'HIGH')}
        >
          <option value="LOW">LOW</option>
          <option value="MEDIUM">MEDIUM</option>
          <option value="HIGH">HIGH</option>
        </select>
        {errors.priority && (
          <p className="field__error" role="alert">
            {errors.priority}
          </p>
        )}
      </div>

      <div className="field">
        <label className="field__label" htmlFor="plannedStartDate">
          시작예정일
        </label>
        <input
          type="date"
          id="plannedStartDate"
          className="field__input"
          value={plannedStartDate}
          onChange={(e) => setPlannedStartDate(e.target.value)}
        />
      </div>

      <div className="field">
        <label className="field__label" htmlFor="dueDate">
          종료예정일
        </label>
        <input
          type="date"
          id="dueDate"
          className="field__input"
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
        />
        {errors.dueDate && (
          <p className="field__error" role="alert">
            {errors.dueDate}
          </p>
        )}
      </div>

      <div className="modal__footer">
        {onCancel && (
          <Button type="button" variant="secondary" onClick={onCancel} disabled={isLoading}>
            취소
          </Button>
        )}
        <Button type="submit" variant="primary" isLoading={isLoading} aria-label={submitLabel}>
          {submitLabel}
        </Button>
      </div>
    </form>
  )
}
