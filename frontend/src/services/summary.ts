import type { Assignment } from '../types/assignment'

export type AssignmentSummary = {
  active: number
  completed: number
  overdue: number
}

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL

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
  items: Assignment[],
): Promise<AssignmentSummary> {
  if (!apiBaseUrl) {
    throw new Error('Не настроен VITE_API_BASE_URL в .env.local')
  }

  let response: Response
  try {
    response = await fetch(`${apiBaseUrl}/api/summary/assignments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        items: items.map(({ status, dueDate }) => ({ status, dueDate })),
      }),
    })
  } catch {
    throw new Error(
      'API недоступен. Проверьте, что backend запущен. Задания в Supabase при этом работают как обычно.',
    )
  }

  const payload: unknown = await response.json().catch(() => null)

  if (!response.ok) {
    const message = (payload as { error?: { message?: unknown } } | null)
      ?.error?.message
    throw new Error(
      typeof message === 'string' ? message : `Ошибка API: ${response.status}`,
    )
  }

  const data = (payload as { data?: unknown } | null)?.data
  if (!isSummary(data)) {
    throw new Error('API вернул неожиданный формат ответа.')
  }
  return data
}