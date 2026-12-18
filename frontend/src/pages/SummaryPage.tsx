import { useState } from 'react'
import { Link } from 'react-router'
import { ApiError } from '../services/api'
import { getAssignmentSummary } from '../services/summary'
import type { AssignmentSummary, SummaryPeriod } from '../services/summary'

type Props = { accessToken: string | null }

type State =
  | { status: 'idle' }
  | { status: 'pending' }
  | { status: 'error'; message: string; expired: boolean }
  | { status: 'success'; data: AssignmentSummary; period: SummaryPeriod }

function shiftDays(days: number): string {
  const date = new Date()
  date.setDate(date.getDate() + days)
  return date.toISOString().slice(0, 10)
}

export function SummaryPage({ accessToken }: Props) {
  const [from, setFrom] = useState(() => shiftDays(-365))
  const [to, setTo] = useState(() => shiftDays(365))
  const [state, setState] = useState<State>({ status: 'idle' })

  async function handleCalculate() {
    if (!from || !to) {
      setState({ status: 'error', message: 'Укажите обе даты периода.', expired: false })
      return
    }
    if (from > to) {
      setState({ status: 'error', message: 'Конец периода раньше начала.', expired: false })
      return
    }
    if (!accessToken) {
      setState({ status: 'error', message: 'Сессия истекла.', expired: true })
      return
    }

    setState({ status: 'pending' })
    try {
      const data = await getAssignmentSummary({ from, to }, accessToken)
      setState({ status: 'success', data, period: { from, to } })
    } catch (error: unknown) {
      if (error instanceof ApiError && error.status === 401) {
        setState({ status: 'error', message: 'Сессия истекла.', expired: true })
      } else if (error instanceof ApiError && Object.keys(error.fields).length > 0) {
        setState({
          status: 'error',
          message: Object.values(error.fields).join('. '),
          expired: false,
        })
      } else {
        setState({
          status: 'error',
          message: error instanceof Error ? error.message : 'Не удалось получить сводку.',
          expired: false,
        })
      }
    }
  }

  const periodChanged =
    state.status === 'success' &&
    (state.period.from !== from || state.period.to !== to)

  return (
    <section>
      <h1>Сводка по заданиям</h1>
      <p>
        Сервер сам читает ваши задания из базы за выбранный период (по сроку
        сдачи, границы включаются) и считает показатели.
      </p>

      <div className="filters-form">
        <div className="filter-field">
          <label htmlFor="sum-from">С</label>
          <input
            id="sum-from"
            type="date"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
          />
        </div>
        <div className="filter-field">
          <label htmlFor="sum-to">По</label>
          <input
            id="sum-to"
            type="date"
            value={to}
            onChange={(e) => setTo(e.target.value)}
          />
        </div>
        <div className="filter-actions">
          <button
            type="button"
            onClick={handleCalculate}
            disabled={state.status === 'pending'}
          >
            {state.status === 'pending' ? 'Считаем…' : 'Рассчитать'}
          </button>
        </div>
      </div>

      {state.status === 'idle' && (
        <p role="status">Сводка ещё не рассчитывалась.</p>
      )}

      {state.status === 'error' && (
        <div>
          <p role="alert">{state.message}</p>
          {state.expired && <Link to="/auth">Войти снова</Link>}
        </div>
      )}

      {state.status === 'success' && (
        <div>
          {periodChanged && (
            <p role="status">Период изменён. Нажмите «Рассчитать», чтобы обновить числа.</p>
          )}
          <p>Период: {state.period.from} — {state.period.to}</p>
          <ul>
            <li>Незавершённые: {state.data.active}</li>
            <li>Выполненные: {state.data.completed}</li>
            <li>Просроченные: {state.data.overdue}</li>
          </ul>
        </div>
      )}
    </section>
  )
}