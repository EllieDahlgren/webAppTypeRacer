import { useEffect, useMemo, useState } from "react";
import type { CharState, TypingStats } from "../types/typing";
import { computeStats, getCharStates } from "../utils/typing";

interface UseTypingGame {
  typed: string;
  setTyped: (value: string) => void;
  states: CharState[];
  stats: TypingStats;
  finished: boolean;
  started: boolean;
  reset: () => void;
}

export function useTypingGame(passage: string): UseTypingGame {
  const [typed, setTypedRaw] = useState("");
  const [startTime, setStartTime] = useState<number | null>(null);
  const [now, setNow] = useState<number>(() => Date.now());

  const finished = typed === passage;

  useEffect(() => {
    if (startTime === null || finished) return;
    const id = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(id);
  }, [startTime, finished]);

  const setTyped = (value: string) => {
    if (finished) return;
    if (startTime === null && value.length > 0) {
      const t = Date.now();
      setStartTime(t);
      setNow(t);
    }
    setTypedRaw(value.slice(0, passage.length));
  };

  const reset = () => {
    setTypedRaw("");
    setStartTime(null);
  };

  const elapsed = startTime === null ? 0 : (now - startTime) / 1000;
  const states = useMemo(() => getCharStates(passage, typed), [passage, typed]);
  const stats = useMemo(
    () => computeStats(passage, typed, elapsed),
    [passage, typed, elapsed],
  );

  return {
    typed,
    setTyped,
    states,
    stats,
    finished,
    started: startTime !== null,
    reset,
  };
}
