import { Ajv } from 'ajv'
import addFormats from 'ajv-formats'
import type { JSONSchema7 } from '../types.js'
import type { ValidationResult, Violation } from './types.js'

const ajv = new Ajv({ allErrors: true, strict: false })
// eslint-disable-next-line @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-call
;(addFormats as any)(ajv)

export function validate(schema: JSONSchema7, data: unknown): ValidationResult {
  const validator = ajv.compile(schema)
  const valid = validator(data)

  if (valid) {
    return { valid: true, violations: [] }
  }

  const violations: Violation[] = (validator.errors ?? []).map((err) => ({
    instancePath: err.instancePath,
    schemaPath: err.schemaPath,
    keyword: err.keyword,
    message: err.message ?? 'unknown error',
    // eslint-disable-next-line @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-member-access
    data: (err as any).data as unknown,
  }))

  return { valid: false, violations }
}
