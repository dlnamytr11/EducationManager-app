import express from 'express'
import type { NextFunction, Request, Response } from 'express'
import cors from 'cors'
import { calculateAssignmentSummary } from './summary.js'
import { HttpError } from './validation.js'
import { loadAllAssignmentsForSummary, parseDateRange } from './summaryData.js'
import { requireUser } from './auth.js'
import { createUserClient } from './supabase.js'
import {
  assignmentColumns,
  mapSupabaseError,
  parseCreateAssignment,
} from './assignments.js'

const app = express()
const port = Number(process.env.PORT ?? 3000)
const frontendOrigin = process.env.FRONTEND_ORIGIN ?? 'http://localhost:5173'

app.use(cors({
  origin: frontendOrigin,
  methods: ['GET', 'POST'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}))
app.use(express.json({ limit: '100kb' }))

app.get('/api/health', (_request, response) => {
  response.status(200).json({ status: 'ok' })
})



app.post('/api/assignments', requireUser, async (req, res) => {
  const input = parseCreateAssignment(req.body)
  const { token, userId } = res.locals.auth as { token: string; userId: string }
  const supabase = createUserClient(token)

  const { data, error } = await supabase
    .from('assignments')
    .insert({
      owner_id: userId,
      course_id: input.courseId,
      title: input.title,
      description: input.description,
      status: input.status,
      due_date: input.dueDate,
      complexity: input.complexity,
    })
    .select(assignmentColumns)
    .single()

  if (error) throw mapSupabaseError(error)
  res.status(201).json({ data })
})

app.get('/api/summary', requireUser, async (req, res) => {
  const range = parseDateRange(req.query)
  const { token } = res.locals.auth as { token: string }
  const supabase = createUserClient(token)
  const items = await loadAllAssignmentsForSummary(supabase, range)
  const data = calculateAssignmentSummary(items, range.today)
  res.status(200).json({ data })
})

// 404: после всех известных маршрутов
app.use((_request, response) => {
  response.status(404).json({
    error: { code: 'NOT_FOUND', message: 'Маршрут не найден' },
  })
})

// Общий обработчик ошибок: ровно 4 аргумента, иначе Express его не распознает
app.use((
  error: unknown,
  _request: Request,
  response: Response,
  _next: NextFunction,
) => {
   if (error instanceof HttpError) {
    response.status(error.status).json({
      error: {
        code: error.code,
        message: error.message,
        ...(error.fields ? { fields: error.fields } : {}),
      },
    })
    return
  }

  const type = (error as { type?: unknown } | null)?.type
  if (type === 'entity.parse.failed') {
    response.status(400).json({
      error: { code: 'VALIDATION_ERROR', message: 'Неверный JSON в теле запроса' },
    })
    return
  }
  if (type === 'entity.too.large') {
    response.status(413).json({
      error: { code: 'PAYLOAD_TOO_LARGE', message: 'Тело запроса слишком большое' },
    })
    return
  }

  console.error(error)
  response.status(500).json({
    error: { code: 'INTERNAL_ERROR', message: 'Ошибка сервера' },
  })
})

app.listen(port, () => console.log(`API: http://localhost:${port}`))