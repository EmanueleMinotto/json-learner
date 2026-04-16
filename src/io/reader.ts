import * as fs from 'node:fs/promises'

export interface InputRecord {
  source: string
  data: unknown
}

export async function* readInput(files: string[]): AsyncGenerator<InputRecord> {
  if (files.length === 0) {
    const raw = await readStdin()
    const trimmed = raw.trim()
    if (!trimmed) return
    yield* parseJsonContent('stdin', trimmed)
    return
  }

  for (const file of files) {
    const raw = await fs.readFile(file, 'utf8')
    yield* parseJsonContent(file, raw.trim())
  }
}

async function readStdin(): Promise<string> {
  const chunks: Buffer[] = []
  for await (const chunk of process.stdin) {
    chunks.push(chunk as Buffer)
  }
  return Buffer.concat(chunks).toString('utf8')
}

function* parseJsonContent(source: string, content: string): Generator<InputRecord> {
  if (!content) return

  // Detect JSON Lines (NDJSON): multiple lines, each a valid JSON value
  const firstChar = content[0]
  const looksLikeJsonLines =
    !firstChar?.match(/[\[{"]/) && content.includes('\n')

  if (looksLikeJsonLines) {
    for (const line of content.split('\n')) {
      const trimmedLine = line.trim()
      if (trimmedLine) {
        yield { source, data: JSON.parse(trimmedLine) }
      }
    }
    return
  }

  // Try single JSON value first
  try {
    yield { source, data: JSON.parse(content) }
    return
  } catch {
    // Fall through to NDJSON line-by-line parsing
  }

  // NDJSON fallback: parse line by line
  for (const line of content.split('\n')) {
    const trimmedLine = line.trim()
    if (trimmedLine) {
      yield { source, data: JSON.parse(trimmedLine) }
    }
  }
}
