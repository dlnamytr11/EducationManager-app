import test from 'node:test'
import assert from 'node:assert/strict'
import { calculateAssignmentSummary } from './summary.js'
import { parseCreateAssignment } from './assignments.js'
import { parseDateRange } from './summaryData.js'
import { HttpError } from './validation.js'

const today = '2026-09-22'

function isValidation400(error: unknown): boolean {
  return error instanceof HttpError && error.status === 400
}

test('empty list gives zeros', () => {
  assert.deepEqual(calculateAssignmentSummary([], today), {
    active: 0, completed: 0, overdue: 0,
  })
})

test('today is not overdue and completed is excluded', () => {
  const result = calculateAssignmentSummary([
    { status: 'not_started', dueDate: '2026-09-22' },
    { status: 'done', dueDate: '2026-09-20' },
    { status: 'in_progress', dueDate: '2026-09-21' },
  ], today)
  assert.deepEqual(result, { active: 2, completed: 1, overdue: 1 })
})

test('null due date is never overdue', () => {
  const result = calculateAssignmentSummary(
    [{ status: 'not_started', dueDate: null }],
    today,
  )
  assert.deepEqual(result, { active: 1, completed: 0, overdue: 0 })
})

test('date range accepts one-day period (both ends included)', () => {
  assert.deepEqual(
    parseDateRange({ from: '2026-01-01', to: '2026-01-01' }, today),
    { from: '2026-01-01', to: '2026-01-01', today },
  )
})

test('date range rejects invalid input', () => {
  assert.throws(() => parseDateRange({}, today), isValidation400)
  assert.throws(
    () => parseDateRange({ from: '2026-02-31', to: '2026-03-01' }, today),
    isValidation400,
  )
  assert.throws(
    () => parseDateRange({ from: '2026-05-02', to: '2026-05-01' }, today),
    isValidation400,
  )
  assert.throws(
    () => parseDateRange({ from: '2000-01-01', to: '2026-01-01' }, today),
    isValidation400,
  )
  assert.throws(
    () => parseDateRange({ from: ['2026-01-01'], to: '2026-01-02' }, today),
    isValidation400,
  )
})

const validBody = {
  courseId: 'web',
  title: '  Лаба 9  ',
  description: '',
  status: 'not_started',
  dueDate: '2026-10-01',
  complexity: 'low',
}

test('create input is normalized', () => {
  assert.deepEqual(parseCreateAssignment(validBody), {
    ...validBody,
    title: 'Лаба 9',
  })
})

test('create input rejects owner_id and bad values', () => {
  assert.throws(
    () => parseCreateAssignment({ ...validBody, owner_id: 'x' }),
    isValidation400,
  )
  assert.throws(
    () => parseCreateAssignment({ ...validBody, title: 'ab' }),
    isValidation400,
  )
  assert.throws(
    () => parseCreateAssignment({ ...validBody, status: 'done', description: '' }),
    isValidation400,
  )
})