function required(name: string): string {
  const value = process.env[name]
  if (!value) {
    throw new Error(`Не задана переменная окружения ${name}`)
  }
  return value
}

function parseOrigins(raw: string): string[] {
  const origins = raw.split(',').map((item) => item.trim()).filter(Boolean)
  if (origins.length === 0) {
    throw new Error('FRONTEND_ORIGIN не содержит адресов')
  }
  for (const origin of origins) {
    let normalized: string
    try {
      normalized = new URL(origin).origin
    } catch {
      throw new Error(`FRONTEND_ORIGIN: некорректный адрес ${origin}`)
    }
    if (normalized !== origin) {
      throw new Error(
        `FRONTEND_ORIGIN: нужен адрес вида https://host без пути и слеша в конце (${origin})`,
      )
    }
  }
  return origins
}

function parsePort(raw: string): number {
  const value = Number(raw)
  if (!Number.isInteger(value) || value < 1) {
    throw new Error('PORT must be a positive integer')
  }
  return value
}

export const supabaseUrl = required('SUPABASE_URL')
export const publishableKey = required('SUPABASE_PUBLISHABLE_KEY')
export const frontendOrigins = parseOrigins(required('FRONTEND_ORIGIN'))
export const port = parsePort(process.env.PORT ?? '3000')
export const host = process.env.HOST ?? '0.0.0.0'