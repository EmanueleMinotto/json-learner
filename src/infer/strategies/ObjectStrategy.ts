import type { JSONSchema7 } from '../../types.js'
import type { SchemaNode } from '../SchemaNode.js'
import type { Strategy } from './base.js'

export class ObjectStrategy implements Strategy {
  private readonly properties = new Map<string, SchemaNode>()
  private required: Set<string> | null = null

  constructor(private readonly nodeFactory: () => SchemaNode) {}

  matchesValue(value: unknown): boolean {
    return typeof value === 'object' && value !== null && !Array.isArray(value)
  }

  matchesSchema(schema: JSONSchema7): boolean {
    return schema.type === 'object' || (schema.properties !== undefined && schema.type === undefined)
  }

  addValue(value: unknown): void {
    const obj = value as Record<string, unknown>
    const keys = new Set(Object.keys(obj))

    for (const [key, val] of Object.entries(obj)) {
      if (!this.properties.has(key)) {
        this.properties.set(key, this.nodeFactory())
      }
      this.properties.get(key)!.addValue(val)
    }

    // required = intersection: only keys present in EVERY object seen
    if (this.required === null) {
      this.required = new Set(keys)
    } else {
      for (const k of this.required) {
        if (!keys.has(k)) {
          this.required.delete(k)
        }
      }
    }
  }

  addSchema(schema: JSONSchema7): void {
    if (schema.properties) {
      for (const [key, subSchema] of Object.entries(schema.properties)) {
        if (!this.properties.has(key)) {
          this.properties.set(key, this.nodeFactory())
        }
        this.properties.get(key)!.addSchema(subSchema)
      }
    }

    const schemaRequired = new Set(schema.required ?? [])
    if (this.required === null) {
      this.required = new Set(schemaRequired)
    } else {
      for (const k of this.required) {
        if (!schemaRequired.has(k)) {
          this.required.delete(k)
        }
      }
    }
  }

  toSchema(): JSONSchema7 {
    const properties: Record<string, JSONSchema7> = {}
    for (const [key, node] of this.properties) {
      properties[key] = node.toSchema()
    }

    const schema: JSONSchema7 = { type: 'object' }
    if (Object.keys(properties).length > 0) {
      schema.properties = properties
    }
    if (this.required !== null && this.required.size > 0) {
      schema.required = [...this.required].sort()
    }

    return schema
  }
}
