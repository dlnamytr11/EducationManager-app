const apiBaseUrl = import.meta.env.VITE_API_BASE_URL

export type ApiErrorBody = {
  code?: string
  message?: string
  fields?: Record<string, string>
}

export class ApiError extends Error {
  status: number
  code: string
  fields: Record<string, string>

  constructor(status: number, body?: ApiErrorBody) {
    super(body?.message ?? `Ошибка API: ${status}`)
    this.status = status
    this.code = body?.code ?? 'UNKNOWN'
    this.fields = body?.fields ?? {}
  }
}

export async function apiFetch<T>(
  path: string,
  accessToken: string,
  init: RequestInit = {},
): Promise<T> {
  if (!apiBaseUrl) {
    throw new Error('Не настроен VITE_API_BASE_URL в .env.local')
  }

  let response: Response
  try {
    response = await fetch(`${apiBaseUrl}${path}`, {
      ...init,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${accessToken}`,
        ...init.headers,
      },
    })
  } catch {
    throw new Error(
      'API недоступен. Проверьте, что backend запущен. Чтение заданий из Supabase продолжает работать.',
    )
  }

  const payload: unknown = await response.json().catch(() => null)
  if (!response.ok) {
    const error = (payload as { error?: ApiErrorBody } | null)?.error
    throw new ApiError(response.status, error)
  }
  return (payload as { data: T }).data
}