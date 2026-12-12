import { useCallback, useEffect, useRef } from "react";
import { fetchWsTicket } from "../api/races";
import { parseServerMessage } from "../api/socketParser";
import { useRaceStore } from "../store/raceStore";
import type { ClientMessage } from "../types/socket";

const WS_URL = import.meta.env.VITE_WS_URL as string;
const MAX_FAILED_ATTEMPTS = 4;

export function useRaceSocket(raceId: number) {
  const socketRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    let cancelled = false;
    let failedAttempts = 0;
    let retryTimer: number | undefined;
    const store = useRaceStore.getState();
    store.reset();

    function scheduleRetry() {
      failedAttempts += 1;
      if (failedAttempts >= MAX_FAILED_ATTEMPTS) {
        store.setError(
          "Could not connect to this race. Are you one of its players?",
        );
        store.setConnection("closed");
        return;
      }
      store.setConnection("reconnecting");
      const delay = 1000 * 2 ** (failedAttempts - 1); // 1s, 2s, 4s
      retryTimer = window.setTimeout(() => void connect(), delay);
    }

    async function connect() {
      if (cancelled) return;
      store.setConnection(failedAttempts === 0 ? "connecting" : "reconnecting");

      let ticket: string;
      try {
        ticket = await fetchWsTicket();
      } catch {
        scheduleRetry();
        return;
      }
      if (cancelled) return;

      const ws = new WebSocket(
        `${WS_URL}/race/${raceId}/?ticket=${encodeURIComponent(ticket)}`,
      );
      socketRef.current = ws;

      ws.onopen = () => {
        failedAttempts = 0;
        store.setError(null);
        store.setConnection("open");
      };
      ws.onmessage = (event: MessageEvent<unknown>) => {
        if (typeof event.data !== "string") return;
        const msg = parseServerMessage(event.data);
        if (msg) store.applyMessage(msg);
      };
      ws.onclose = () => {
        if (socketRef.current === ws) socketRef.current = null;
        if (cancelled) return;
        scheduleRetry();
      };
    }

    void connect();

    return () => {
      cancelled = true;
      window.clearTimeout(retryTimer);
      socketRef.current?.close();
    };
  }, [raceId]);

  const send = useCallback((msg: ClientMessage) => {
    const ws = socketRef.current;
    if (ws && ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify(msg));
  }, []);

  return { send };
}
