import { Link } from 'react-router'
import { AssignmentCard } from '../components/AssignmentCard'
import { AssignmentFiltersForm } from '../components/AssignmentFiltersForm'
import { useCourses } from '../hooks/useCourses'
import { emptyAssignmentFilters } from '../services/assignments'
import type { AssignmentFilters } from '../services/assignments'
import type { Assignment } from '../types/assignment'

type Props = {
  assignments: Assignment[]
  filters: AssignmentFilters
  loading: boolean
  error: string
  onRetry: () => void
  onApplyFilters: (filters: AssignmentFilters) => void
}

export function AssignmentsPage({
  assignments, filters, loading, error, onRetry, onApplyFilters,
}: Props) {
  const { load } = useCourses()
  const courses = load.status === 'success' ? load.data : []

  const hasFilters =
    filters.query !== '' ||
    filters.status !== 'all' ||
    filters.courseId !== 'all'

  let content
  if (loading) {
    content = <p role="status">Загружаем задания…</p>
  } else if (error) {
    content = (
      <div>
        <p role="alert">{error}</p>
        <button type="button" onClick={onRetry}>Повторить</button>
      </div>
    )
  } else if (assignments.length === 0) {
    content = hasFilters ? (
      <div>
        <p>Совпадений нет.</p>
        <button type="button" onClick={() => onApplyFilters(emptyAssignmentFilters)}>
          Сбросить фильтры
        </button>
      </div>
    ) : (
      <p>Заданий пока нет. <Link to="/assignments/new">Создайте первое</Link>.</p>
    )
  } else {
    content = (
      <div className="assignment-list">
        {assignments.map((assignment) => (
          <AssignmentCard key={assignment.id} assignment={assignment} />
        ))}
      </div>
    )
  }

  return (
    <section>
      <h1>Мои задания</h1>
      <Link to="/assignments/new">Добавить задание</Link>

      <AssignmentFiltersForm
        key={JSON.stringify(filters)}
        value={filters}
        courses={courses}
        pending={loading}
        onApply={onApplyFilters}
      />

      {content}
    </section>
  )
}