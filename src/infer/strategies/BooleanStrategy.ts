import type { JSONSchema7 } from '../../types.js'
import type { Strategy } from './base.js'

export class BooleanStrategy implements Strategy {
  matchesValue(value: unknown): boolean {
    return typeof value === 'boolean'
  }

  matchesSchema(schema: JSONSchema7): boolean {
    return schema.type === 'boolean'
  }

  addValue(_value: unknown): void {
    // booleans have no sub-structure
  }

  addSchema(_schema: JSONSchema7): void {
    // boolean schema has no sub-structure
  }

  toSchema(): JSONSchema7 {
    return { type: 'boolean' }
  }
}
