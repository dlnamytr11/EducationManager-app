export type SummaryAssignment = {
  status: 'not_started' | 'in_progress' | 'done'
  dueDate: string | null
}

export type AssignmentSummary = {
  active: number
  completed: number
  overdue: number
}

export function calculateAssignmentSummary(
  items: SummaryAssignment[],
  today: string,
): AssignmentSummary {
  return {
    active: items.filter((item) => item.status !== 'done').length,
    completed: items.filter((item) => item.status === 'done').length,
    overdue: items.filter(
      (item) =>
        item.status !== 'done' &&
        item.dueDate !== null &&
        item.dueDate < today,
    ).length,
  }
}