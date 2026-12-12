import { useEffect, useState } from "react";

// Seconds until startedAt (0 means "go"). Returns null if no start time is set yet.
export function useCountdown(startedAt: number | null): number | null {
  const [now, setNow] = useState<number>(() => Date.now());

  useEffect(() => {
    if (startedAt === null) return;
    const id = setInterval(() => {
      const t = Date.now();
      setNow(t);
      if (t >= startedAt) clearInterval(id);
    }, 100);
    return () => clearInterval(id);
  }, [startedAt]);

  if (startedAt === null) return null;
  return Math.max(0, Math.ceil((startedAt - now) / 1000));
}
