import { SchemaNode } from './SchemaNode.js'
import type { JSONSchema7 } from '../types.js'

export function inferSchema(value: unknown): JSONSchema7 {
  return new SchemaNode().addValue(value).toSchema()
}

export function inferFromMany(values: unknown[]): JSONSchema7 {
  const node = new SchemaNode()
  for (const v of values) {
    node.addValue(v)
  }
  return node.toSchema()
}
