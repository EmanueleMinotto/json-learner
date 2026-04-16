import { describe, it, expect } from 'vitest'
import { SchemaNode } from '../SchemaNode.js'

describe('ObjectStrategy (via SchemaNode)', () => {
  it('infers simple object schema', () => {
    const node = new SchemaNode()
    node.addValue({ name: 'Alice', age: 30 })
    const schema = node.toSchema()
    expect(schema.type).toBe('object')
    expect(schema.properties?.['name']).toEqual({ type: 'string' })
    expect(schema.properties?.['age']).toEqual({ type: 'integer' })
    expect(schema.required).toEqual(['age', 'name'])
  })

  it('required = intersection across objects', () => {
    const node = new SchemaNode()
    node.addValue({ name: 'Alice', age: 30 })
    node.addValue({ name: 'Bob' })
    const schema = node.toSchema()
    expect(schema.required).toEqual(['name'])
    expect(schema.required).not.toContain('age')
  })

  it('required is empty if a key is always absent', () => {
    const node = new SchemaNode()
    node.addValue({ a: 1 })
    node.addValue({ b: 2 })
    const schema = node.toSchema()
    expect(schema.required ?? []).toEqual([])
  })

  it('merges schema and value (required intersection)', () => {
    const node = new SchemaNode()
    node.addSchema({
      type: 'object',
      properties: { name: { type: 'string' }, age: { type: 'integer' } },
      required: ['name', 'age'],
    })
    node.addValue({ name: 'Bob' }) // age missing
    const schema = node.toSchema()
    expect(schema.required).not.toContain('age')
    expect(schema.required).toContain('name')
  })

  it('accumulates new properties from new values', () => {
    const node = new SchemaNode()
    node.addSchema({ type: 'object', properties: { a: { type: 'string' } }, required: ['a'] })
    node.addValue({ a: 'hello', b: 42 })
    const schema = node.toSchema()
    expect(schema.properties?.['b']).toEqual({ type: 'integer' })
  })

  it('matchesSchema for object type', () => {
    const node = new SchemaNode()
    node.addSchema({ type: 'object' })
    expect(node.toSchema().type).toBe('object')
  })
})

describe('ArrayStrategy (via SchemaNode)', () => {
  it('infers array schema', () => {
    const node = new SchemaNode()
    node.addValue([1, 2, 3])
    const schema = node.toSchema()
    expect(schema.type).toBe('array')
    expect(schema.items).toEqual({ type: 'integer' })
  })

  it('promotes item type to number when float present', () => {
    const node = new SchemaNode()
    node.addValue([1, 2.5])
    const schema = node.toSchema()
    expect(schema.items).toEqual({ type: 'number' })
  })

  it('empty array produces array schema without items', () => {
    const node = new SchemaNode()
    node.addValue([])
    const schema = node.toSchema()
    expect(schema.type).toBe('array')
    expect(schema.items).toBeUndefined()
  })

  it('merges items schema from addSchema', () => {
    const node = new SchemaNode()
    node.addSchema({ type: 'array', items: { type: 'string' } })
    node.addValue([42])
    const schema = node.toSchema()
    // items should be anyOf string|integer (or type array)
    expect(schema.items).toBeDefined()
  })
})
