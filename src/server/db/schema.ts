import { date, integer, pgTable, serial, text, timestamp, varchar } from 'drizzle-orm/pg-core'

export const tickets = pgTable('tickets', {
  id: serial('id').primaryKey(),
  title: varchar('title', { length: 200 }).notNull(),
  description: text('description'),
  status: varchar('status', { length: 20 }).notNull().default('BACKLOG'),
  priority: varchar('priority', { length: 10 }).notNull().default('MEDIUM'),
  position: integer('position').notNull(),
  plannedStartDate: date('planned_start_date', { mode: 'string' }),
  dueDate: date('due_date', { mode: 'string' }),
  startedAt: timestamp('started_at', { mode: 'string' }),
  completedAt: timestamp('completed_at', { mode: 'string' }),
  createdAt: timestamp('created_at', { mode: 'string' }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { mode: 'string' }).notNull().defaultNow(),
})
