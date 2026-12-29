import { expect, test } from 'vitest'
import { classifyFailure } from '@/lib/ai/classify-error'

test.each([
  [400, 'safety', 'blocked'],
  [400, 'prohibited_content', 'blocked'],
  [200, 'SAFETY', 'blocked'],
  [429, 'rate_limit_exceeded', 'limit'],
  [429, 'quota_exceeded', 'limit'],
  [429, null, 'limit'],
  [400, 'API_KEY_INVALID', 'not-configured'],
  [401, null, 'not-configured'],
  [403, 'PERMISSION_DENIED', 'not-configured'],
  [400, 'invalid_request', 'unavailable'],
  [400, null, 'unavailable'],
  [404, 'model_not_found', 'unavailable'],
  [503, 'service_unavailable', 'unavailable'],
  [null, 'network', 'unavailable'],
])('%s %s → %s', (status, code, expected) => {
  expect(classifyFailure({ status, code })).toBe(expected)
})
