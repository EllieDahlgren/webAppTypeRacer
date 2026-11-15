import type { CharState, TypingStats } from '../types/typing'

export function getCharStates(passage: string, typed: string): CharState[] {
  return passage.split('').map((char, i): CharState => {
    if (i >= typed.length) return i === typed.length ? 'current' : 'pending'
    return typed[i] === char ? 'correct' : 'incorrect'
  })
}

export function computeStats(
  passage: string,
  typed: string,
  elapsedSeconds: number,
): TypingStats {
  let correctChars = 0
  for (let i = 0; i < typed.length; i++) {
    if (typed[i] === passage[i]) correctChars++
  }
  const minutes = Math.max(elapsedSeconds, 1) / 60
  return {
    wpm: Math.round(correctChars / 5 / minutes),
    accuracy: typed.length === 0 ? 100 : Math.round((correctChars / typed.length) * 100),
    correctChars,
    progress: passage.length === 0 ? 0 : Math.min(typed.length / passage.length, 1),
  }
}