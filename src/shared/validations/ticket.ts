import { z } from 'zod'

const MSG_TITLE_REQUIRED = '제목을 입력해주세요'
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/

export const createTicketSchema = z.object({
  title: z
    .string({ required_error: MSG_TITLE_REQUIRED })
    .min(1, MSG_TITLE_REQUIRED)
    .max(200, '제목은 200자 이내로 입력해주세요')
    .refine((val) => val.trim().length > 0, MSG_TITLE_REQUIRED),
  description: z.string().max(1000, '설명은 1000자 이내로 입력해주세요').optional(),
  priority: z
    .enum(['LOW', 'MEDIUM', 'HIGH'], {
      errorMap: () => ({ message: '우선순위는 LOW, MEDIUM, HIGH 중 선택해주세요' }),
    })
    .optional(),
  plannedStartDate: z.string().regex(DATE_REGEX).optional(),
  dueDate: z
    .string()
    .regex(DATE_REGEX)
    .refine(
      (val) => val >= new Date().toISOString().split('T')[0],
      '종료예정일은 오늘 이후 날짜를 선택해주세요'
    )
    .optional(),
})

export const updateTicketSchema = z.object({
  title: z
    .string()
    .min(1, MSG_TITLE_REQUIRED)
    .max(200, '제목은 200자 이내로 입력해주세요')
    .refine((val) => val.trim().length > 0, MSG_TITLE_REQUIRED)
    .optional(),
  description: z.string().max(1000, '설명은 1000자 이내로 입력해주세요').nullable().optional(),
  priority: z
    .enum(['LOW', 'MEDIUM', 'HIGH'], {
      errorMap: () => ({ message: '우선순위는 LOW, MEDIUM, HIGH 중 선택해주세요' }),
    })
    .optional(),
  plannedStartDate: z.string().regex(DATE_REGEX).nullable().optional(),
  dueDate: z
    .string()
    .regex(DATE_REGEX)
    .refine(
      (val) => val >= new Date().toISOString().split('T')[0],
      '종료예정일은 오늘 이후 날짜를 선택해주세요'
    )
    .nullable()
    .optional(),
})

export const reorderTicketSchema = z.object({
  ticketId: z.number().int().positive(),
  status: z.enum(['BACKLOG', 'TODO', 'IN_PROGRESS'], {
    errorMap: () => ({ message: '상태는 BACKLOG, TODO, IN_PROGRESS 중 선택해주세요' }),
  }),
  position: z.number().int(),
})

export type CreateTicketInput = z.infer<typeof createTicketSchema>
export type UpdateTicketInput = z.infer<typeof updateTicketSchema>
export type ReorderTicketInput = z.infer<typeof reorderTicketSchema>
