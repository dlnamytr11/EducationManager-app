import express from 'express'
import type { NextFunction, Request, Response } from 'express'
import cors from 'cors'
import { calculateAssignmentSummary } from './summary.js'
import { HttpError, parseSummaryBody } from './validation.js'

const app = express()
const port = Number(process.env.PORT ?? 3000)
const frontendOrigin = process.env.FRONTEND_ORIGIN ?? 'http://localhost:5173'

app.use(cors({
  origin: frontendOrigin,
  methods: ['GET', 'POST'],
  allowedHeaders: ['Content-Type'],
}))
app.use(express.json({ limit: '100kb' }))

app.get('/api/health', (_request, response) => {
  response.status(200).json({ status: 'ok' })
})

app.post('/api/summary/:kind', (request, response) => {
  if (request.params.kind !== 'assignments') {
    throw new HttpError(404, 'NOT_FOUND', 'Вид сводки не найден')
  }

  const items = parseSummaryBody(request.body)
  const today = new Date().toISOString().slice(0, 10)
  const data = calculateAssignmentSummary(items, today)
  response.status(200).json({ data })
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
      error: { code: error.code, message: error.message },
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