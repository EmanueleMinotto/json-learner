export interface Violation {
  instancePath: string
  schemaPath: string
  keyword: string
  message: string
  data: unknown
}

export interface ValidationResult {
  valid: boolean
  violations: Violation[]
}
