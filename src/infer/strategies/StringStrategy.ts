import type { JSONSchema7 } from '../../types.js'
import type { Strategy } from './base.js'

export class StringStrategy implements Strategy {
  matchesValue(value: unknown): boolean {
    return typeof value === 'string'
  }

  matchesSchema(schema: JSONSchema7): boolean {
    return schema.type === 'string'
  }

  addValue(_value: unknown): void {
    // strings have no sub-structure to learn
  }

  addSchema(_schema: JSONSchema7): void {
    // string schema has no sub-structure to merge
  }

  toSchema(): JSONSchema7 {
    return { type: 'string' }
  }
}
