import { createClient } from '@supabase/supabase-js'
import type { NextFunction, Request, Response } from 'express'
import { publishableKey, supabaseUrl } from './config.js'
import { HttpError } from './validation.js'

const authClient = createClient(supabaseUrl, publishableKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
    detectSessionInUrl: false,
  },
})

export async function requireUser(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const header = req.get('authorization')
  if (!header?.startsWith('Bearer ')) {
    next(new HttpError(401, 'UNAUTHORIZED', 'Требуется вход'))
    return
  }

  const token = header.slice('Bearer '.length).trim()
  if (!token) {
    next(new HttpError(401, 'UNAUTHORIZED', 'Требуется вход'))
    return
  }

  const { data, error } = await authClient.auth.getUser(token)
  if (error || !data.user) {
    next(new HttpError(401, 'UNAUTHORIZED', 'Сессия недействительна'))
    return
  }

  res.locals.auth = { token, userId: data.user.id }
  next()
}