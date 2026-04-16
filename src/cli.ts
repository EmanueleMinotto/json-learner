#!/usr/bin/env node
import { Command, Option } from 'commander'
import { readInput } from './io/reader.js'
import { writeOutput } from './io/writer.js'
import { inferFromMany } from './infer/inferSchema.js'
import { SchemaNode } from './infer/SchemaNode.js'
import { validate } from './validate/validator.js'
import { generateDocs } from './document/generator.js'
import type { JSONSchema7 } from './types.js'
import * as fs from 'node:fs/promises'

const program = new Command()

program
  .name('json-learner')
  .description('Infer and merge JSON Schemas (draft-07) from JSON data')
  .argument('[files...]', 'JSON files to process (reads stdin if omitted)')
  .option('--schema <file>', 'Existing schema to refine or validate against')
  .addOption(
    new Option('--strict', 'Validate only (read-only); exit 1 on violations [requires --schema]').conflicts('moderate'),
  )
  .addOption(
    new Option(
      '--moderate',
      'Validate and refine; emit violations as JSON Lines to stdout, update schema, exit 0 [requires --schema]',
    ).conflicts('strict'),
  )
  .option('--output <file>', 'Write output schema to file instead of stdout')
  .option('--document [dir]', 'Generate markdown docs into directory (default: ./docs)')
  .option('--format', 'Pretty-print output JSON')
  .action(async (files: string[], opts: {
    schema?: string
    strict?: boolean
    moderate?: boolean
    output?: string
    document?: string | boolean
    format?: boolean
  }) => {
    if ((opts.strict || opts.moderate) && !opts.schema) {
      program.error('--strict and --moderate require --schema to be specified')
    }

    let existingSchema: JSONSchema7 | undefined

    if (opts.schema) {
      const raw = await fs.readFile(opts.schema, 'utf8')
      existingSchema = JSON.parse(raw) as JSONSchema7
    }

    const inputRecords: Array<{ source: string; data: unknown }> = []
    for await (const record of readInput(files)) {
      inputRecords.push(record)
    }

    if (opts.strict) {
      await runStrict(existingSchema!, inputRecords)
      return
    }

    if (opts.moderate) {
      await runModerate(existingSchema!, inputRecords, opts.output, opts.format)
      return
    }

    // Generation / refinement mode
    let outputSchema: JSONSchema7

    if (existingSchema) {
      const node = new SchemaNode().addSchema(existingSchema)
      for (const { data } of inputRecords) {
        node.addValue(data)
      }
      outputSchema = node.toSchema()
    } else {
      outputSchema = inferFromMany(inputRecords.map((r) => r.data))
    }

    await writeOutput(outputSchema, opts.output, opts.format)

    if (opts.document !== undefined) {
      const dir = typeof opts.document === 'string' ? opts.document : 'docs'
      await generateDocs(outputSchema, dir)
    }
  })

async function runStrict(
  schema: JSONSchema7,
  records: Array<{ source: string; data: unknown }>,
): Promise<void> {
  let hasViolations = false

  for (const { source, data } of records) {
    const result = validate(schema, data)
    if (!result.valid) {
      hasViolations = true
      for (const v of result.violations) {
        process.stderr.write(`${source}: ${v.instancePath || '/'} — ${v.message}\n`)
      }
    }
  }

  process.exit(hasViolations ? 1 : 0)
}

async function runModerate(
  schema: JSONSchema7,
  records: Array<{ source: string; data: unknown }>,
  output?: string,
  pretty?: boolean,
): Promise<void> {
  const node = new SchemaNode().addSchema(schema)

  for (const { source, data } of records) {
    const result = validate(schema, data)
    for (const v of result.violations) {
      process.stdout.write(JSON.stringify({ source, ...v }) + '\n')
    }
    node.addValue(data)
  }

  const updatedSchema = node.toSchema()
  await writeOutput(updatedSchema, output, pretty)
  process.exit(0)
}

program.parseAsync(process.argv).catch((err: unknown) => {
  process.stderr.write(`Error: ${String(err)}\n`)
  process.exit(1)
})
