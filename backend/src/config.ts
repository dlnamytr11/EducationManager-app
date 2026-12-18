function required(name: string): string {
  const value = process.env[name]
  if (!value) {
    throw new Error(`Не задана переменная окружения ${name}`)
  }
  return value
}

export const supabaseUrl = required('SUPABASE_URL')
export const publishableKey = required('SUPABASE_PUBLISHABLE_KEY')