export interface TokenPair {
  access: string;
  refresh: string;
}

export interface UserProfile {
  id: number;
  username: string;
  email: string;
  avatar: string;
  best_wpm: number;
}

export interface RegisterPayload {
  username: string;
  email: string;
  password: string;
}

export interface LoginPayload {
  username: string;
  password: string;
}

// DRF returns field errors like { "password": ["Too short."] }
export type FieldErrors = Record<string, string[]>;

// Every list endpoint is paginated
export interface Paginated<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export interface Passage {
  id: number;
  text: string;
  difficulty: number;
}

export type RaceStatus = "waiting" | "running" | "finished";

export interface RaceResult {
  id: number;
  username: string;
  avatar: string;
  wpm: number | null;
  accuracy: number | null;
  finished_at: string | null;
}

export interface Race {
  id: number;
  status: RaceStatus;
  started_at: string | null;
  created_at: string;
  passage: Passage;
  results: RaceResult[];
}

export interface CreateRacePayload {
  passage_id?: number;
}

export interface LeaderboardEntry {
  username: string;
  avatar: string | null;
  best_wpm: number;
  races: number;
}
