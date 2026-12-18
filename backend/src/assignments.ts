import type { PostgrestError } from '@supabase/supabase-js'
import { HttpError, isIsoDate } from './validation.js'

export type CreateAssignmentInput = {
  courseId: string
  title: string
  description: string
  status: 'not_started' | 'in_progress' | 'done'
  dueDate: string
  complexity: 'low' | 'medium' | 'high'
}

export const assignmentColumns = `
  id, owner_id, course_id, title, description,
  status, due_date, complexity, created_at,
  courses(id, name)
`

const allowedKeys = [
  'courseId', 'title', 'description', 'status', 'dueDate', 'complexity',
]
const statuses = ['not_started', 'in_progress', 'done'] as const
const complexities = ['low', 'medium', 'high'] as const

function oneOf<T extends string>(list: readonly T[], value: unknown): T | null {
  return typeof value === 'string'
    ? (list.find((item) => item === value) ?? null)
    : null
}

export function parseCreateAssignment(value: unknown): CreateAssignmentInput {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new HttpError(400, 'VALIDATION_ERROR', 'Ожидается JSON-объект')
  }
  const body = value as Record<string, unknown>
  const fields: Record<string, string> = {}

  for (const key of Object.keys(body)) {
    if (!allowedKeys.includes(key)) {
      fields[key] = 'Поле не принимается API'
    }
  }

  const title = typeof body.title === 'string' ? body.title.trim() : ''
  if (title.length < 3 || title.length > 100) {
    fields.title = 'От 3 до 100 символов'
  }

  const description =
    typeof body.description === 'string' ? body.description.trim() : null
  if (description === null || description.length > 2000) {
    fields.description = 'Строка не длиннее 2000 символов'
  }

  const courseId = typeof body.courseId === 'string' ? body.courseId.trim() : ''
  if (!courseId || courseId.length > 50) {
    fields.courseId = 'Выберите курс'
  }

  const status = oneOf(statuses, body.status)
  if (!status) fields.status = 'Недопустимый статус'

  const complexity = oneOf(complexities, body.complexity)
  if (!complexity) fields.complexity = 'Недопустимая сложность'

  const dueDate = body.dueDate
  if (!isIsoDate(dueDate)) fields.dueDate = 'Дата в формате ГГГГ-ММ-ДД'

  if (status === 'done' && description === '') {
    fields.description = 'Для выполненного задания нужно описание результата'
  }

  if (
    Object.keys(fields).length > 0 ||
    !status || !complexity || !isIsoDate(dueDate) || description === null
  ) {
    throw new HttpError(400, 'VALIDATION_ERROR', 'Проверьте поля запроса', fields)
  }

  return { courseId, title, description, status, dueDate, complexity }
}

export function mapSupabaseError(error: PostgrestError): Error {
  switch (error.code) {
    case '23503': // нарушение внешнего ключа
      return new HttpError(400, 'VALIDATION_ERROR', 'Связанная запись не найдена', {
        courseId: 'Курс не найден',
      })
    case '23502': // NOT NULL
    case '23514': // CHECK
      return new HttpError(400, 'VALIDATION_ERROR', 'Данные нарушают ограничения базы')
    case 'PGRST301': // JWT недействителен или истёк
      return new HttpError(401, 'UNAUTHORIZED', 'Сессия недействительна')
    default:
      return new Error(`Supabase: ${error.code} ${error.message}`)
  }
}