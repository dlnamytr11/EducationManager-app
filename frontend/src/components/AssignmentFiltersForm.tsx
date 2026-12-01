import { useState } from 'react'
import type { FormEvent } from 'react'
import type { Course } from '../types/course'
import { emptyAssignmentFilters } from '../services/assignments'
import type { AssignmentFilters } from '../services/assignments'

type Props = {
  value: AssignmentFilters
  courses: Course[]
  pending: boolean
  onApply: (filters: AssignmentFilters) => void
}

export function AssignmentFiltersForm({ value, courses, pending, onApply }: Props) {
  const [draft, setDraft] = useState<AssignmentFilters>(() => ({ ...value }))

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    onApply({ ...draft, query: draft.query.trim() })
  }

  function reset() {
    setDraft(emptyAssignmentFilters)
    onApply(emptyAssignmentFilters)
  }

  return (
    <form className="filters-form" onSubmit={submit}>
    <div className="filter-field">
      <label htmlFor="f-query">Поиск по названию</label>
      <input
        id="f-query"
        maxLength={100}
        value={draft.query}
        onChange={(e) => setDraft({ ...draft, query: e.target.value })}
      />
    </div>

      <div className="filter-field">
      <label htmlFor="f-status">Статус</label>
      <select
        id="f-status"
        value={draft.status}
        onChange={(e) => {
          const v = e.target.value
          if (v === 'all' || v === 'not_started' || v === 'in_progress' || v === 'done') {
            setDraft({ ...draft, status: v })
          }
        }}
      >
        <option value="all">Все</option>
        <option value="not_started">Не начато</option>
        <option value="in_progress">В процессе</option>
        <option value="done">Выполнено</option>
      </select>
    </div>

      <div className="filter-field">
      <label htmlFor="f-course">Курс</label>
      <select
        id="f-course"
        value={draft.courseId}
        onChange={(e) => setDraft({ ...draft, courseId: e.target.value })}
      >
        <option value="all">Все</option>
        {courses.map((course) => (
          <option key={course.id} value={course.id}>{course.name}</option>
        ))}
      </select>
    </div>

      <div className="filter-actions">
      <button type="submit" disabled={pending}>
        {pending ? 'Ищем…' : 'Применить'}
      </button>
      <button type="button" onClick={reset} disabled={pending}>
        Сбросить
      </button>
    </div>
  </form>
  )
}