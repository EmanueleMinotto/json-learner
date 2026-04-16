import type { JSONSchema7 } from '../../types.js'
import type { Strategy } from './base.js'

export class NumberStrategy implements Strategy {
  private _type: 'integer' | 'number' = 'integer'

  matchesValue(value: unknown): boolean {
    return typeof value === 'number'
  }

  matchesSchema(schema: JSONSchema7): boolean {
    return schema.type === 'integer' || schema.type === 'number'
  }

  addValue(value: unknown): void {
    if (typeof value === 'number' && !Number.isInteger(value)) {
      this._type = 'number'
    }
  }

  addSchema(schema: JSONSchema7): void {
    if (schema.type === 'number') {
      this._type = 'number'
    }
  }

  toSchema(): JSONSchema7 {
    return { type: this._type }
  }
}
