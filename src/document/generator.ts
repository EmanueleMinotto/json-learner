import * as fs from 'node:fs/promises'
import * as path from 'node:path'
import type { JSONSchema7 } from '../types.js'

interface DocFile {
  fileName: string
  content: string | object
}

interface JsonSchema2MdResult {
  schema?: DocFile[]
  readme?: DocFile[]
  docs?: DocFile[]
  [key: string]: unknown
}

export async function generateDocs(schema: JSONSchema7, outputDir: string): Promise<void> {
  await fs.mkdir(outputDir, { recursive: true })

  const { jsonschema2md } = await import('@adobe/jsonschema2md')

  const result = jsonschema2md(schema, { includeReadme: true }) as unknown as JsonSchema2MdResult

  const writeFile = async (file: DocFile, subdir?: string): Promise<void> => {
    const content =
      typeof file.content === 'string'
        ? file.content
        : JSON.stringify(file.content, null, 2)
    const dest = subdir
      ? path.join(outputDir, subdir, file.fileName)
      : path.join(outputDir, file.fileName)
    await fs.mkdir(path.dirname(dest), { recursive: true })
    await fs.writeFile(dest, content, 'utf8')
  }

  for (const [key, value] of Object.entries(result)) {
    if (Array.isArray(value)) {
      for (const file of value as DocFile[]) {
        if (file.fileName && file.content !== undefined) {
          await writeFile(file, key === 'docs' ? undefined : key)
        }
      }
    }
  }
}
