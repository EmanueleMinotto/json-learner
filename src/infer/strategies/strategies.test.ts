import { describe, it, expect } from 'vitest'
import { NullStrategy } from './NullStrategy.js'
import { BooleanStrategy } from './BooleanStrategy.js'
import { StringStrategy } from './StringStrategy.js'
import { NumberStrategy } from './NumberStrategy.js'

describe('NullStrategy', () => {
  const s = new NullStrategy()

  it('matchesValue for null', () => {
    expect(s.matchesValue(null)).toBe(true)
    expect(s.matchesValue(undefined)).toBe(false)
    expect(s.matchesValue(0)).toBe(false)
    expect(s.matchesValue('')).toBe(false)
  })

  it('matchesSchema for type null', () => {
    expect(s.matchesSchema({ type: 'null' })).toBe(true)
    expect(s.matchesSchema({ type: 'string' })).toBe(false)
  })

  it('toSchema returns {type: null}', () => {
    expect(s.toSchema()).toEqual({ type: 'null' })
  })
})

describe('BooleanStrategy', () => {
  const s = new BooleanStrategy()

  it('matchesValue for booleans', () => {
    expect(s.matchesValue(true)).toBe(true)
    expect(s.matchesValue(false)).toBe(true)
    expect(s.matchesValue(0)).toBe(false)
    expect(s.matchesValue(null)).toBe(false)
  })

  it('matchesSchema for type boolean', () => {
    expect(s.matchesSchema({ type: 'boolean' })).toBe(true)
    expect(s.matchesSchema({ type: 'string' })).toBe(false)
  })

  it('toSchema returns {type: boolean}', () => {
    expect(s.toSchema()).toEqual({ type: 'boolean' })
  })
})

describe('StringStrategy', () => {
  const s = new StringStrategy()

  it('matchesValue for strings', () => {
    expect(s.matchesValue('')).toBe(true)
    expect(s.matchesValue('hello')).toBe(true)
    expect(s.matchesValue(42)).toBe(false)
    expect(s.matchesValue(null)).toBe(false)
  })

  it('matchesSchema for type string', () => {
    expect(s.matchesSchema({ type: 'string' })).toBe(true)
    expect(s.matchesSchema({ type: 'number' })).toBe(false)
  })

  it('toSchema returns {type: string}', () => {
    expect(s.toSchema()).toEqual({ type: 'string' })
  })
})

describe('NumberStrategy', () => {
  it('starts as integer', () => {
    const s = new NumberStrategy()
    s.addValue(42)
    expect(s.toSchema()).toEqual({ type: 'integer' })
  })

  it('promotes to number when float added', () => {
    const s = new NumberStrategy()
    s.addValue(42)
    s.addValue(3.14)
    expect(s.toSchema()).toEqual({ type: 'number' })
  })

  it('stays number once promoted', () => {
    const s = new NumberStrategy()
    s.addValue(3.14)
    s.addValue(42)
    expect(s.toSchema()).toEqual({ type: 'number' })
  })

  it('matchesValue for numbers', () => {
    const s = new NumberStrategy()
    expect(s.matchesValue(0)).toBe(true)
    expect(s.matchesValue(3.14)).toBe(true)
    expect(s.matchesValue('3')).toBe(false)
    expect(s.matchesValue(null)).toBe(false)
  })

  it('matchesSchema for integer', () => {
    const s = new NumberStrategy()
    expect(s.matchesSchema({ type: 'integer' })).toBe(true)
    expect(s.matchesSchema({ type: 'number' })).toBe(true)
    expect(s.matchesSchema({ type: 'string' })).toBe(false)
  })

  it('addSchema promotes to number', () => {
    const s = new NumberStrategy()
    s.addValue(42)
    s.addSchema({ type: 'number' })
    expect(s.toSchema()).toEqual({ type: 'number' })
  })

  it('addSchema integer does not demote number', () => {
    const s = new NumberStrategy()
    s.addValue(3.14)
    s.addSchema({ type: 'integer' })
    expect(s.toSchema()).toEqual({ type: 'number' })
  })
})
