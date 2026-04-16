import * as fs from 'node:fs/promises'
import type { JSONSchema7 } from '../types.js'

export async function writeOutput(
  schema: JSONSchema7,
  dest?: string,
  pretty = false,
): Promise<void> {
  const json = pretty
    ? JSON.stringify(schema, null, 2) + '\n'
    : JSON.stringify(schema) + '\n'

  if (dest) {
    await fs.writeFile(dest, json, 'utf8')
  } else {
    process.stdout.write(json)
  }
}
