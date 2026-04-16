import type { JSONSchema7, JSONSchemaType } from '../types.js'
import type { Strategy } from './strategies/base.js'
import { NullStrategy } from './strategies/NullStrategy.js'
import { BooleanStrategy } from './strategies/BooleanStrategy.js'
import { NumberStrategy } from './strategies/NumberStrategy.js'
import { StringStrategy } from './strategies/StringStrategy.js'
import { ObjectStrategy } from './strategies/ObjectStrategy.js'
import { ArrayStrategy } from './strategies/ArrayStrategy.js'

type StrategyConstructor = new (nodeFactory: () => SchemaNode) => Strategy

const STRATEGY_CLASSES: StrategyConstructor[] = [
  NullStrategy as unknown as StrategyConstructor,
  BooleanStrategy as unknown as StrategyConstructor,
  NumberStrategy as unknown as StrategyConstructor,
  StringStrategy as unknown as StrategyConstructor,
  ArrayStrategy,
  ObjectStrategy,
]

export class SchemaNode {
  private readonly activeStrategies: Strategy[] = []

  private nodeFactory(): SchemaNode {
    return new SchemaNode()
  }

  addValue(value: unknown): this {
    const existing = this.activeStrategies.find((s) => s.matchesValue(value))
    if (existing) {
      existing.addValue(value)
      return this
    }

    for (const Cls of STRATEGY_CLASSES) {
      const candidate = new Cls(this.nodeFactory.bind(this))
      if (candidate.matchesValue(value)) {
        candidate.addValue(value)
        this.activeStrategies.push(candidate)
        return this
      }
    }

    return this
  }

  addSchema(schema: JSONSchema7): this {
    // Handle anyOf: recurse into each branch
    if (schema.anyOf) {
      for (const branch of schema.anyOf) {
        this.addSchema(branch)
      }
      return this
    }

    // Handle type array: treat each type as a separate schema
    if (Array.isArray(schema.type)) {
      for (const t of schema.type) {
        this.addSchema({ ...schema, type: t })
      }
      return this
    }

    const existing = this.activeStrategies.find((s) => s.matchesSchema(schema))
    if (existing) {
      existing.addSchema(schema)
      return this
    }

    for (const Cls of STRATEGY_CLASSES) {
      const candidate = new Cls(this.nodeFactory.bind(this))
      if (candidate.matchesSchema(schema)) {
        candidate.addSchema(schema)
        this.activeStrategies.push(candidate)
        return this
      }
    }

    return this
  }

  toSchema(): JSONSchema7 {
    if (this.activeStrategies.length === 0) {
      return {}
    }

    if (this.activeStrategies.length === 1) {
      return this.activeStrategies[0]!.toSchema()
    }

    const schemas = this.activeStrategies.map((s) => s.toSchema())

    // If all schemas are simple single-type schemas, collapse to type array
    const allSimple = schemas.every(
      (s) =>
        typeof s.type === 'string' &&
        Object.keys(s).length === 1,
    )
    if (allSimple) {
      const types = schemas.map((s) => s.type as JSONSchemaType)
      const result: JSONSchema7 = {}
      result.type = types
      return result
    }

    return { anyOf: schemas }
  }
}
