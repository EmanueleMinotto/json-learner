import type { JSONSchema7 } from '../../types.js'

export interface Strategy {
  matchesValue(value: unknown): boolean
  matchesSchema(schema: JSONSchema7): boolean
  addValue(value: unknown): void
  addSchema(schema: JSONSchema7): void
  toSchema(): JSONSchema7
}
