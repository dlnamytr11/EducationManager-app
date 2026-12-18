import { createClient } from '@supabase/supabase-js'
import { publishableKey, supabaseUrl } from './config.js'

export function createUserClient(token: string) {
  return createClient(supabaseUrl, publishableKey, {
    accessToken: async () => token,
    auth: {
      autoRefreshToken: false,
      persistSession: false,
      detectSessionInUrl: false,
    },
  })
}