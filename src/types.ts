export type JSONSchemaType =
  | 'null'
  | 'boolean'
  | 'integer'
  | 'number'
  | 'string'
  | 'array'
  | 'object'

export interface JSONSchema7 {
  $schema?: string
  $id?: string
  title?: string
  description?: string
  type?: JSONSchemaType | JSONSchemaType[]
  properties?: Record<string, JSONSchema7>
  required?: string[]
  additionalProperties?: boolean | JSONSchema7
  items?: JSONSchema7 | JSONSchema7[]
  anyOf?: JSONSchema7[]
  oneOf?: JSONSchema7[]
  allOf?: JSONSchema7[]
  enum?: unknown[]
  const?: unknown
  format?: string
  minimum?: number
  maximum?: number
  minLength?: number
  maxLength?: number
  pattern?: string
  $defs?: Record<string, JSONSchema7>
  definitions?: Record<string, JSONSchema7>
  [key: string]: unknown
}
