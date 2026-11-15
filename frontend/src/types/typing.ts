export type CharState = 'correct' | 'incorrect' | 'current' | 'pending'

export interface TypingStats {
    wpm: number
    accuracy: number
    correctChars: number
    progress: number
}