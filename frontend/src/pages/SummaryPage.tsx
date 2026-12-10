import { useState } from 'react'
import { getAssignmentSummary } from '../services/summary'
import type { AssignmentSummary } from '../services/summary'
import type { Assignment } from '../types/assignment'

type Props = { assignments: Assignment[] }

type State =
  | { status: 'idle' }
  | { status: 'pending' }
  | { status: 'error'; message: string }
  | { status: 'success'; data: AssignmentSummary; source: Assignment[] }

export function SummaryPage({ assignments }: Props) {
  const [state, setState] = useState<State>({ status: 'idle' })

  async function handleCalculate() {
    setState({ status: 'pending' })
    try {
      const data = await getAssignmentSummary(assignments)
      setState({ status: 'success', data, source: assignments })
    } catch (error: unknown) {
      setState({
        status: 'error',
        message:
          error instanceof Error ? error.message : 'Не удалось получить сводку.',
      })
    }
  }

  const stale = state.status === 'success' && state.source !== assignments

  return (
    <section>
      <h1>Сводка по заданиям</h1>
      <p>Расчёт выполняет отдельный сервер (Node API) по текущему списку заданий.</p>

      <button
        type="button"
        onClick={handleCalculate}
        disabled={state.status === 'pending'}
      >
        {state.status === 'pending' ? 'Считаем…' : 'Рассчитать'}
      </button>

      {state.status === 'idle' && (
        <p role="status">Сводка ещё не рассчитывалась.</p>
      )}

      {state.status === 'error' && <p role="alert">{state.message}</p>}

      {state.status === 'success' && (
        <div>
          {stale && (
            <p role="status">
              Список заданий изменился. Числа устарели, нажмите «Рассчитать».
            </p>
          )}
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