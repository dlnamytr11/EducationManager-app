import { apiFetch } from './api'

export type AssignmentSummary = {
  active: number
  completed: number
  overdue: number
}

export type SummaryPeriod = { from: string; to: string }

function isSummary(value: unknown): value is AssignmentSummary {
  if (typeof value !== 'object' || value === null) return false
  const v = value as Record<string, unknown>
  return (
    typeof v.active === 'number' &&
    typeof v.completed === 'number' &&
    typeof v.overdue === 'number'
  )
}

export async function getAssignmentSummary(
  period: SummaryPeriod,
  accessToken: string,
): Promise<AssignmentSummary> {
  const params = new URLSearchParams({ from: period.from, to: period.to })
  const data = await apiFetch<unknown>(`/api/summary?${params}`, accessToken)
  if (!isSummary(data)) {
    throw new Error('API вернул неожиданный формат ответа.')
  }
  return data
}