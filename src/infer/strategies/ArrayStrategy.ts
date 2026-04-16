import type { JSONSchema7 } from '../../types.js'
import type { SchemaNode } from '../SchemaNode.js'
import type { Strategy } from './base.js'

export class ArrayStrategy implements Strategy {
  private readonly itemNode: SchemaNode

  constructor(nodeFactory: () => SchemaNode) {
    this.itemNode = nodeFactory()
  }

  matchesValue(value: unknown): boolean {
    return Array.isArray(value)
  }

  matchesSchema(schema: JSONSchema7): boolean {
    return schema.type === 'array' || (schema.items !== undefined && schema.type === undefined)
  }

  addValue(value: unknown): void {
    const arr = value as unknown[]
    for (const item of arr) {
      this.itemNode.addValue(item)
    }
  }

  addSchema(schema: JSONSchema7): void {
    if (schema.items && !Array.isArray(schema.items)) {
      this.itemNode.addSchema(schema.items)
    }
  }

  toSchema(): JSONSchema7 {
    const itemSchema = this.itemNode.toSchema()
    const schema: JSONSchema7 = { type: 'array' }
    // Only include items if we've learned something about them
    if (Object.keys(itemSchema).length > 0) {
      schema.items = itemSchema
    }
    return schema
  }
}
