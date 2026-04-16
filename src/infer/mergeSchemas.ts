import { SchemaNode } from './SchemaNode.js'
import type { JSONSchema7 } from '../types.js'

export function mergeSchemas(existing: JSONSchema7, newValue: unknown): JSONSchema7 {
  return new SchemaNode().addSchema(existing).addValue(newValue).toSchema()
}

export function mergeSchemasMany(existing: JSONSchema7, values: unknown[]): JSONSchema7 {
  const node = new SchemaNode().addSchema(existing)
  for (const v of values) {
    node.addValue(v)
  }
  return node.toSchema()
}
