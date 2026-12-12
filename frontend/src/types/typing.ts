export type CharState = "correct" | "incorrect" | "current" | "pending";

export interface TypingStats {
  wpm: number;
  accuracy: number;
  correctChars: number;
  progress: number;
}

export interface Player {
  id: string;
  name: string;
  progress: number; // 0 to 1
  wpm: number;
}
