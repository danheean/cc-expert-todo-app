export const STATUS = {
  BACKLOG: 'BACKLOG',
  TODO: 'TODO',
  IN_PROGRESS: 'IN_PROGRESS',
  DONE: 'DONE',
} as const

export const PRIORITY = {
  LOW: 'LOW',
  MEDIUM: 'MEDIUM',
  HIGH: 'HIGH',
} as const

export const COLUMN_ORDER = [
  STATUS.BACKLOG,
  STATUS.TODO,
  STATUS.IN_PROGRESS,
  STATUS.DONE,
] as const

export const COLUMN_LABELS: Record<keyof typeof STATUS, string> = {
  BACKLOG: '백로그',
  TODO: 'TODO',
  IN_PROGRESS: '진행 중',
  DONE: '완료',
}

export const PRIORITY_LABELS: Record<keyof typeof PRIORITY, string> = {
  LOW: '낮음',
  MEDIUM: '보통',
  HIGH: '높음',
}

export const DONE_VISIBILITY_HOURS = 24
export const POSITION_GAP = 1024
