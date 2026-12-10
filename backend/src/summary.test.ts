import test from 'node:test'
import assert from 'node:assert/strict'
import { calculateAssignmentSummary } from './summary.js'
import { HttpError, parseSummaryBody } from './validation.js'

test('empty list gives zeros', () => {
  assert.deepEqual(calculateAssignmentSummary([], '2026-09-22'), {
    active: 0, completed: 0, overdue: 0,
  })
})

test('today is not overdue and completed is excluded', () => {
  const result = calculateAssignmentSummary([
    { status: 'not_started', dueDate: '2026-09-22' },
    { status: 'done', dueDate: '2026-09-20' },
    { status: 'in_progress', dueDate: '2026-09-21' },
  ], '2026-09-22')
  assert.deepEqual(result, { active: 2, completed: 1, overdue: 1 })
})

test('null due date is never overdue', () => {
  const result = calculateAssignmentSummary(
    [{ status: 'not_started', dueDate: null }],
    '2026-09-22',
  )
  assert.deepEqual(result, { active: 1, completed: 0, overdue: 0 })
})

test('parser accepts a valid body', () => {
  const body = { items: [{ status: 'done', dueDate: '2026-09-22' }] }
  assert.deepEqual(parseSummaryBody(body), body.items)
})

function isValidation400(error: unknown): boolean {
  return error instanceof HttpError && error.status === 400
}

test('parser rejects invalid bodies with 400', () => {
  assert.throws(() => parseSummaryBody(null), isValidation400)
  assert.throws(() => parseSummaryBody({}), isValidation400)
  assert.throws(() => parseSummaryBody({ items: 'x' }), isValidation400)
  assert.throws(
    () => parseSummaryBody({ items: [{ status: 'xxx', dueDate: null }] }),
    isValidation400,
  )
  assert.throws(
    () => parseSummaryBody({ items: [{ status: 'done', dueDate: '2026-02-31' }] }),
    isValidation400,
  )
})