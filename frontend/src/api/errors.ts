import axios from 'axios'
import type { FieldErrors } from '../types/api'

export interface ParsedError {
  message: string
  fields: FieldErrors
}

export function parseApiError(error: unknown): ParsedError {
  if (!axios.isAxiosError(error)) {
    return { message: 'Something went wrong. Please try again.', fields: {} }
  }
  if (!error.response) {
    return { message: 'Cannot reach the server. Is it running?', fields: {} }
  }

  const { status, data } = error.response

  if (status === 400 && typeof data === 'object' && data !== null) {
    const fields: FieldErrors = {}
    for (const [key, value] of Object.entries(data as Record<string, unknown>)) {
      if (Array.isArray(value)) fields[key] = value.map(String)
      else if (typeof value === 'string') fields[key] = [value]
    }
    return { message: 'Please fix the problems below.', fields }
  }
  if (status === 401) return { message: 'Incorrect username or password.', fields: {} }
  if (status === 403) return { message: 'You are not allowed to do that.', fields: {} }
  if (status === 404) return { message: 'That could not be found.', fields: {} }
  if (status >= 500) return { message: 'The server had a problem. Try again shortly.', fields: {} }
  return { message: 'Something went wrong. Please try again.', fields: {} }
}