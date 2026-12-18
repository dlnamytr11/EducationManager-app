import { supabase } from '../lib/supabase'
import type { Assignment, AssignmentDraft } from '../types/assignment'
import { apiFetch } from './api'

type AssignmentRow = {
  id: string
  owner_id: string
  course_id: string
  title: string
  description: string
  status: Assignment['status']
  due_date: string
  complexity: Assignment['complexity']
  created_at: string
  courses: { id: string; name: string } | null
}

export type AssignmentFilters = {
  query: string
  status: 'all' | Assignment['status']
  courseId: 'all' | string
}

export const emptyAssignmentFilters: AssignmentFilters = {
  query: '',
  status: 'all',
  courseId: 'all',
}

const assignmentColumns =
  'id, owner_id, course_id, title, description, status, due_date, complexity, created_at, courses(id, name)'

function fromRow(row: AssignmentRow): Assignment {
  if (!row.courses) {
    throw new Error('Для задания не найден курс: данные несогласованы.')
  }
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    course: row.course_id,
    courseName: row.courses.name,
    status: row.status,
    dueDate: row.due_date,
    complexity: row.complexity,
  }
}

function toWrite(draft: AssignmentDraft) {
  return {
    course_id: draft.course,
    title: draft.title.trim(),
    description: draft.description.trim(),
    status: draft.status,
    due_date: draft.dueDate,
    complexity: draft.complexity,
  }
}

export async function getAssignments(
  filters: AssignmentFilters = emptyAssignmentFilters,
): Promise<Assignment[]> {
  let request = supabase
    .from('assignments')
    .select(assignmentColumns)
    .order('created_at', { ascending: false })

  const query = filters.query.trim()
  if (query) request = request.ilike('title', `%${query}%`)
  if (filters.status !== 'all') request = request.eq('status', filters.status)
  if (filters.courseId !== 'all') request = request.eq('course_id', filters.courseId)

  const { data, error } = await request
    .overrideTypes<AssignmentRow[], { merge: false }>()

  if (error) throw new Error(`Не удалось загрузить задания: ${error.message}`)
  return data.map(fromRow)
}


export async function updateAssignment(
  id: string,
  draft: AssignmentDraft,
): Promise<void> {
  const { error } = await supabase
    .from('assignments')
    .update(toWrite(draft))
    .eq('id', id)

  if (error) throw new Error(`Не удалось изменить задание: ${error.message}`)
}

export async function deleteAssignment(id: string): Promise<void> {
  const { error } = await supabase.from('assignments').delete().eq('id', id)

  if (error) throw new Error(`Не удалось удалить задание: ${error.message}`)
}

export async function createAssignmentViaApi(
  draft: AssignmentDraft,
  accessToken: string,
): Promise<Assignment> {
  const row = await apiFetch<AssignmentRow>('/api/assignments', accessToken, {
    method: 'POST',
    body: JSON.stringify({
      courseId: draft.course,
      title: draft.title,
      description: draft.description,
      status: draft.status,
      dueDate: draft.dueDate,
      complexity: draft.complexity,
    }),
  })
  return fromRow(row)
}