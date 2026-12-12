import type { CharState, TypingStats } from "../types/typing";

export function getCharStates(passage: string, typed: string): CharState[] {
  return passage.split("").map((char, i): CharState => {
    if (i >= typed.length) return i === typed.length ? "current" : "pending";
    return typed[i] === char ? "correct" : "incorrect";
  });
}

export function computeStats(
  passage: string,
  typed: string,
  elapsedSeconds: number,
): TypingStats {
  let correctChars = 0;
  for (let i = 0; i < typed.length; i++) {
    if (typed[i] === passage[i]) correctChars++;
  }
  const minutes = Math.max(elapsedSeconds, 1) / 60;
  return {
    wpm: Math.round(correctChars / 5 / minutes),
    accuracy:
      typed.length === 0
        ? 100
        : Math.round((correctChars / typed.length) * 100),
    correctChars,
    progress:
      passage.length === 0 ? 0 : Math.min(typed.length / passage.length, 1),
  };
}

export interface WordStatus {
  word: string;
  status: "done" | "wrong" | "active" | "upcoming";
}

// Splits "The quick fox" into ["The ", "quick ", "fox"]
const WORD_PATTERN = /\S+\s*/g;

export function getWordStatuses(passage: string, typed: string): WordStatus[] {
  const words = passage.match(WORD_PATTERN) ?? [];
  let offset = 0;
  return words.map((word): WordStatus => {
    const start = offset;
    const end = offset + word.length;
    offset = end;
    if (typed.length <= start) return { word, status: "upcoming" };
    if (typed.length < end) return { word, status: "active" };
    const typedWord = typed.slice(start, end);
    return { word, status: typedWord === word ? "done" : "wrong" };
  });
}
