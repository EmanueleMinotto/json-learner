import { describe, it, expect } from 'vitest'
import { SchemaNode } from './SchemaNode.js'

describe('SchemaNode', () => {
  it('empty node returns empty schema', () => {
    const node = new SchemaNode()
    expect(node.toSchema()).toEqual({})
  })

  it('single string value', () => {
    const node = new SchemaNode()
    node.addValue('hello')
    expect(node.toSchema()).toEqual({ type: 'string' })
  })

  it('single null value', () => {
    const node = new SchemaNode()
    node.addValue(null)
    expect(node.toSchema()).toEqual({ type: 'null' })
  })

  it('multi-type: string + null → type array', () => {
    const node = new SchemaNode()
    node.addValue('hello')
    node.addValue(null)
    const schema = node.toSchema()
    expect(schema.type).toEqual(expect.arrayContaining(['string', 'null']))
  })

  it('multi-type: string + integer → type array', () => {
    const node = new SchemaNode()
    node.addValue('hello')
    node.addValue(42)
    const schema = node.toSchema()
    expect(schema.type).toEqual(expect.arrayContaining(['string', 'integer']))
  })

  it('object + string → anyOf (not simple type)', () => {
    const node = new SchemaNode()
    node.addValue({ a: 1 })
    node.addValue('hello')
    const schema = node.toSchema()
    expect(schema.anyOf).toBeDefined()
    expect(schema.anyOf?.length).toBe(2)
  })

  it('addSchema then addValue stays consistent', () => {
    const node = new SchemaNode()
    node.addSchema({ type: 'string' })
    node.addValue('world')
    expect(node.toSchema()).toEqual({ type: 'string' })
  })

  it('addSchema with anyOf creates multiple strategies', () => {
    const node = new SchemaNode()
    node.addSchema({ anyOf: [{ type: 'string' }, { type: 'null' }] })
    const schema = node.toSchema()
    expect(schema.type).toEqual(expect.arrayContaining(['string', 'null']))
  })

  it('addSchema with type array creates multiple strategies', () => {
    const node = new SchemaNode()
    node.addSchema({ type: ['string', 'integer'] })
    const schema = node.toSchema()
    expect(schema.type).toEqual(expect.arrayContaining(['string', 'integer']))
  })
})
