import type { JSONSchema7 } from '../../types.js'
import type { Strategy } from './base.js'

export class NullStrategy implements Strategy {
  matchesValue(value: unknown): boolean {
    return value === null
  }

  matchesSchema(schema: JSONSchema7): boolean {
    return schema.type === 'null'
  }

  addValue(_value: unknown): void {
    // null has no sub-structure to learn
  }

  addSchema(_schema: JSONSchema7): void {
    // null schema has no sub-structure
  }

  toSchema(): JSONSchema7 {
    return { type: 'null' }
  }
}
