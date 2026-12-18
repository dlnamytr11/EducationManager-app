import type { SupabaseClient } from '@supabase/supabase-js'
import { mapSupabaseError } from './assignments.js'
import type { SummaryAssignment } from './summary.js'
import { HttpError, isIsoDate } from './validation.js'

export type DateRange = { from: string; to: string; today: string }

const MAX_PERIOD_DAYS = 3660
const PAGE_SIZE = 500

function dayNumber(date: string): number {
  return Date.parse(`${date}T00:00:00Z`) / 86_400_000
}

export function parseDateRange(
  query: unknown,
  today: string = new Date().toISOString().slice(0, 10),
): DateRange {
  const source = (query ?? {}) as Record<string, unknown>
  const { from, to } = source
  const fields: Record<string, string> = {}

  if (!isIsoDate(from)) fields.from = 'Дата в формате ГГГГ-ММ-ДД'
  if (!isIsoDate(to)) fields.to = 'Дата в формате ГГГГ-ММ-ДД'
  if (!isIsoDate(from) || !isIsoDate(to)) {
    throw new HttpError(400, 'VALIDATION_ERROR', 'Неверные параметры периода', fields)
  }

  if (from > to) {
    throw new HttpError(400, 'VALIDATION_ERROR', 'Неверные параметры периода', {
      to: 'Конец периода раньше начала',
    })
  }
  if (dayNumber(to) - dayNumber(from) > MAX_PERIOD_DAYS) {
    throw new HttpError(400, 'VALIDATION_ERROR', 'Неверные параметры периода', {
      to: 'Период не длиннее 10 лет',
    })
  }
  return { from, to, today }
}

type SummaryRow = { status: string; due_date: string }

function toSummaryAssignment(row: SummaryRow): SummaryAssignment {
  const { status } = row
  if (status !== 'not_started' && status !== 'in_progress' && status !== 'done') {
    throw new Error(`Неожиданный статус в базе: ${status}`)
  }
  return { status, dueDate: row.due_date }
}

export async function loadAllAssignmentsForSummary(
  supabase: SupabaseClient,
  range: DateRange,
): Promise<SummaryAssignment[]> {
  const result: SummaryAssignment[] = []

  for (let offset = 0; ; offset += PAGE_SIZE) {
    const { data, error } = await supabase
      .from('assignments')
      .select('status, due_date')
      .gte('due_date', range.from)
      .lte('due_date', range.to)
      .order('id')
      .range(offset, offset + PAGE_SIZE - 1)
      .overrideTypes<SummaryRow[], { merge: false }>()

    if (error) throw mapSupabaseError(error)
    result.push(...data.map(toSummaryAssignment))
    if (data.length < PAGE_SIZE) return result
  }
}