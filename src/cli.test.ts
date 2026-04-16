import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { execa } from 'execa'
import * as fs from 'node:fs/promises'
import * as path from 'node:path'
import { fileURLToPath } from 'node:url'
import type { JSONSchema7 } from './types.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')
const CLI = path.join(ROOT, 'dist', 'cli.js')
const FIXTURES = path.join(__dirname, 'fixtures')
const SCHEMA = path.join(FIXTURES, 'schema-base.json')
const NO_AGE = path.join(FIXTURES, 'no-age.json')
const VALID_USER = path.join(FIXTURES, 'valid-user.json')
const TMP = path.join(ROOT, 'tmp-test')

beforeAll(async () => {
  await fs.mkdir(TMP, { recursive: true })
})

afterAll(async () => {
  await fs.rm(TMP, { recursive: true, force: true })
})

describe('CLI — schema generation', () => {
  it('infers schema from stdin', async () => {
    const { stdout } = await execa('node', [CLI], {
      input: '{"name":"Alice","age":30}',
    })
    const schema = JSON.parse(stdout) as JSONSchema7
    expect(schema.type).toBe('object')
    expect(schema.properties?.['name']?.type).toBe('string')
    expect(schema.properties?.['age']?.type).toBe('integer')
  })

  it('infers schema from file', async () => {
    const { stdout } = await execa('node', [CLI, VALID_USER])
    const schema = JSON.parse(stdout) as JSONSchema7
    expect(schema.type).toBe('object')
    expect(schema.required).toContain('name')
    expect(schema.required).toContain('age')
  })

  it('--format pretty-prints JSON', async () => {
    const { stdout } = await execa('node', [CLI, '--format'], {
      input: '{"x":1}',
    })
    expect(stdout).toContain('\n')
    expect(stdout).toContain('  ')
  })

  it('writes schema to --output file', async () => {
    const outFile = path.join(TMP, 'out-schema.json')
    await execa('node', [CLI, '--output', outFile], {
      input: '{"x":1}',
    })
    const content = await fs.readFile(outFile, 'utf8')
    const schema = JSON.parse(content) as JSONSchema7
    expect(schema.type).toBe('object')
  })
})

describe('CLI — schema refinement', () => {
  it('merge makes missing field optional', async () => {
    const { stdout } = await execa('node', [CLI, '--schema', SCHEMA, NO_AGE])
    const schema = JSON.parse(stdout) as JSONSchema7
    expect(schema.required).toContain('name')
    expect(schema.required).not.toContain('age')
  })

  it('merge keeps required when field is always present', async () => {
    const { stdout } = await execa('node', [CLI, '--schema', SCHEMA, VALID_USER])
    const schema = JSON.parse(stdout) as JSONSchema7
    expect(schema.required).toContain('name')
    expect(schema.required).toContain('age')
  })
})

describe('CLI — strict mode', () => {
  it('exits 0 on valid data', async () => {
    const { exitCode } = await execa('node', [CLI, '--schema', SCHEMA, '--strict'], {
      input: '{"name":"Bob","age":25}',
    })
    expect(exitCode).toBe(0)
  })

  it('exits 1 on violation', async () => {
    const result = await execa('node', [CLI, '--schema', SCHEMA, '--strict'], {
      input: '{"name":123,"age":25}',
      reject: false,
    })
    expect(result.exitCode).toBe(1)
  })

  it('writes violations to stderr', async () => {
    const result = await execa('node', [CLI, '--schema', SCHEMA, '--strict'], {
      input: '{"name":123}',
      reject: false,
    })
    expect(result.stderr).toBeTruthy()
  })

  it('errors without --schema', async () => {
    const result = await execa('node', [CLI, '--strict'], {
      input: '{}',
      reject: false,
    })
    expect(result.exitCode).not.toBe(0)
  })
})

describe('CLI — moderate mode', () => {
  it('exits 0 even with violations', async () => {
    const result = await execa('node', [CLI, '--schema', SCHEMA, '--moderate'], {
      input: '{"name":123}',
      reject: false,
    })
    expect(result.exitCode).toBe(0)
  })

  it('emits violations as JSON Lines on stdout', async () => {
    const result = await execa('node', [CLI, '--schema', SCHEMA, '--moderate'], {
      input: '{"name":123}',
      reject: false,
    })
    // stdout may contain JSON Lines (violations) followed by updated schema
    const lines = result.stdout.split('\n').filter(Boolean)
    // At least the updated schema line should be present
    expect(lines.length).toBeGreaterThan(0)
    // Violation lines should be parseable JSON
    const violationLines = lines.filter((l) => {
      try {
        const obj = JSON.parse(l) as Record<string, unknown>
        return 'keyword' in obj
      } catch {
        return false
      }
    })
    expect(violationLines.length).toBeGreaterThan(0)
  })

  it('outputs updated schema even with violations', async () => {
    const result = await execa('node', [CLI, '--schema', SCHEMA, '--moderate'], {
      input: '{"name":"Alice"}',
      reject: false,
    })
    const lines = result.stdout.split('\n').filter(Boolean)
    // Last line should be the updated schema (or the only output if no violations)
    const schemaLine = lines[lines.length - 1]
    const schema = JSON.parse(schemaLine!) as JSONSchema7
    expect(schema.type).toBe('object')
  })

  it('errors without --schema', async () => {
    const result = await execa('node', [CLI, '--moderate'], {
      input: '{}',
      reject: false,
    })
    expect(result.exitCode).not.toBe(0)
  })

  it('writes updated schema to --output file', async () => {
    const outFile = path.join(TMP, 'moderate-out.json')
    await execa('node', [CLI, '--schema', SCHEMA, '--moderate', '--output', outFile], {
      input: '{"name":"Alice"}',
    })
    const content = await fs.readFile(outFile, 'utf8')
    const schema = JSON.parse(content) as JSONSchema7
    expect(schema.type).toBe('object')
  })
})

describe('CLI — mutual exclusion', () => {
  it('--strict and --moderate together error', async () => {
    const result = await execa(
      'node',
      [CLI, '--schema', SCHEMA, '--strict', '--moderate'],
      { input: '{}', reject: false },
    )
    expect(result.exitCode).not.toBe(0)
  })
})

