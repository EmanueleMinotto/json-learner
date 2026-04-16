import { describe, it, expect } from 'vitest'
import { inferSchema, inferFromMany } from './inferSchema.js'
import { mergeSchemas, mergeSchemasMany } from './mergeSchemas.js'

describe('inferSchema', () => {
  it('infers string', () => {
    expect(inferSchema('hello')).toEqual({ type: 'string' })
  })

  it('infers integer', () => {
    expect(inferSchema(42)).toEqual({ type: 'integer' })
  })

  it('infers float as number', () => {
    expect(inferSchema(3.14)).toEqual({ type: 'number' })
  })

  it('infers boolean', () => {
    expect(inferSchema(true)).toEqual({ type: 'boolean' })
  })

  it('infers null', () => {
    expect(inferSchema(null)).toEqual({ type: 'null' })
  })

  it('infers array of strings', () => {
    const schema = inferSchema(['a', 'b'])
    expect(schema.type).toBe('array')
    expect(schema.items).toEqual({ type: 'string' })
  })

  it('infers nested object', () => {
    const schema = inferSchema({
      user: { name: 'Alice', age: 30 },
      active: true,
    })
    expect(schema.type).toBe('object')
    expect(schema.properties?.['user']?.type).toBe('object')
    expect(schema.properties?.['active']?.type).toBe('boolean')
  })

  it('infers array of objects', () => {
    const schema = inferSchema([
      { id: 1, name: 'a' },
      { id: 2, name: 'b' },
    ])
    expect(schema.type).toBe('array')
    const items = schema.items as import('../types.js').JSONSchema7
    expect(items.type).toBe('object')
    expect(items.properties?.['id']).toEqual({ type: 'integer' })
  })
})

describe('inferFromMany', () => {
  it('unifies multiple values', () => {
    const schema = inferFromMany([
      { name: 'Alice', age: 30 },
      { name: 'Bob' },
    ])
    expect(schema.required).toContain('name')
    expect(schema.required).not.toContain('age')
  })

  it('promotes integer to number', () => {
    const schema = inferFromMany([1, 2.5, 3])
    expect(schema.type).toBe('number')
  })

  it('handles mixed types', () => {
    const schema = inferFromMany(['hello', null])
    expect(schema.type).toEqual(expect.arrayContaining(['string', 'null']))
  })
})

describe('mergeSchemas', () => {
  it('expands required when new value misses a field', () => {
    const existing = {
      type: 'object' as const,
      properties: { name: { type: 'string' as const }, age: { type: 'integer' as const } },
      required: ['name', 'age'],
    }
    const updated = mergeSchemas(existing, { name: 'Bob' })
    expect(updated.required).not.toContain('age')
    expect(updated.required).toContain('name')
  })

  it('keeps required when all values present', () => {
    const existing = {
      type: 'object' as const,
      properties: { name: { type: 'string' as const } },
      required: ['name'],
    }
    const updated = mergeSchemas(existing, { name: 'Carol', extra: true })
    expect(updated.required).toContain('name')
    expect(updated.properties?.['extra']).toBeDefined()
  })

  it('promotes integer to number', () => {
    const existing = { type: 'integer' as const }
    const updated = mergeSchemas(existing, 3.14)
    expect(updated.type).toBe('number')
  })
})

describe('mergeSchemasMany', () => {
  it('merges schema with multiple values', () => {
    const existing = {
      type: 'object' as const,
      properties: { a: { type: 'string' as const }, b: { type: 'integer' as const } },
      required: ['a', 'b'],
    }
    const updated = mergeSchemasMany(existing, [{ a: 'x', b: 1 }, { a: 'y' }])
    expect(updated.required).toContain('a')
    expect(updated.required).not.toContain('b')
  })
})
