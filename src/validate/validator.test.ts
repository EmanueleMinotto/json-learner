import { describe, it, expect } from 'vitest'
import { validate } from './validator.js'

describe('validate', () => {
  const schema = {
    type: 'object' as const,
    properties: {
      name: { type: 'string' as const },
      age: { type: 'integer' as const },
    },
    required: ['name', 'age'],
  }

  it('valid data returns no violations', () => {
    const result = validate(schema, { name: 'Alice', age: 30 })
    expect(result.valid).toBe(true)
    expect(result.violations).toHaveLength(0)
  })

  it('wrong type returns violation', () => {
    const result = validate(schema, { name: 123, age: 30 })
    expect(result.valid).toBe(false)
    expect(result.violations.length).toBeGreaterThan(0)
    expect(result.violations[0]?.keyword).toBeDefined()
    expect(result.violations[0]?.instancePath).toBe('/name')
  })

  it('missing required field returns violation', () => {
    const result = validate(schema, { name: 'Bob' })
    expect(result.valid).toBe(false)
    expect(result.violations.some((v) => v.keyword === 'required')).toBe(true)
  })

  it('all errors are reported (allErrors: true)', () => {
    const result = validate(schema, { name: 123, age: 'not-a-number' })
    expect(result.violations.length).toBeGreaterThanOrEqual(2)
  })

  it('violation has message', () => {
    const result = validate(schema, { name: 42, age: 1 })
    expect(result.violations[0]?.message).toBeTruthy()
  })
})
