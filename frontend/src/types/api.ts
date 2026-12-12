export interface TokenPair {
  access: string
  refresh: string
}

export interface UserProfile {
  id: number
  username: string
  email: string
  avatar: string
  best_wpm: number
}

export interface RegisterPayload {
  username: string
  email: string
  password: string
}

export interface LoginPayload {
  username: string
  password: string
}

// DRF returns field errors like { "password": ["Too short."] }
export type FieldErrors = Record<string, string[]>