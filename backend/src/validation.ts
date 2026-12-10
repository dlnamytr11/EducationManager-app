import type { SummaryAssignment } from './summary.js'

export class HttpError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
  ) {
    super(message)
  }
}

const statuses = ['not_started', 'in_progress', 'done']

function isIsoDate(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false
  }
  const date = new Date(`${value}T00:00:00Z`)
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
}

function isSummaryAssignment(value: unknown): value is SummaryAssignment {
  if (typeof value !== 'object' || value === null) return false
  const item = value as { status?: unknown; dueDate?: unknown }
  return (
    typeof item.status === 'string' &&
    statuses.includes(item.status) &&
    (item.dueDate === null || isIsoDate(item.dueDate))
  )
}

export function parseSummaryBody(value: unknown): SummaryAssignment[] {
  if (!value || typeof value !== 'object') {
    throw new HttpError(400, 'VALIDATION_ERROR', 'Ожидается JSON-объект')
  }
  const items = (value as { items?: unknown }).items
  if (!Array.isArray(items) || items.length > 500) {
    throw new HttpError(
      400,
      'VALIDATION_ERROR',
      'items должен быть массивом до 500 элементов',
    )
  }
  if (!items.every(isSummaryAssignment)) {
    throw new HttpError(400, 'VALIDATION_ERROR', 'Проверьте поля элементов')
  }
  return items
}