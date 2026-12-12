import { create } from "zustand";
import type { RaceStatus } from "../types/api";
import type { ServerMessage } from "../types/socket";

export type ConnectionState =
  "idle" | "connecting" | "open" | "reconnecting" | "closed";

export interface LivePlayer {
  username: string;
  progress: number; // 0 to 1
  wpm: number;
  accuracy: number;
  place: number | null;
}

interface RaceState {
  connection: ConnectionState;
  status: RaceStatus | null;
  startedAt: number | null; // milliseconds since epoch
  players: Record<string, LivePlayer>; // keyed by username
  error: string | null;
  setConnection: (connection: ConnectionState) => void;
  setError: (error: string | null) => void;
  applyMessage: (msg: ServerMessage) => void;
  reset: () => void;
}

const initialState = {
  connection: "idle" as ConnectionState,
  status: null as RaceStatus | null,
  startedAt: null as number | null,
  players: {} as Record<string, LivePlayer>,
  error: null as string | null,
};

const blank = (username: string): LivePlayer => ({
  username,
  progress: 0,
  wpm: 0,
  accuracy: 100,
  place: null,
});

export const useRaceStore = create<RaceState>((set) => ({
  ...initialState,

  setConnection: (connection) => set({ connection }),
  setError: (error) => set({ error }),
  reset: () => set(initialState),

  applyMessage: (msg) => {
    switch (msg.type) {
      case "welcome":
        set({
          status: msg.status,
          startedAt: msg.started_at ? Date.parse(msg.started_at) : null,
        });
        break;
      case "start":
        set({ status: "running", startedAt: Date.parse(msg.started_at) });
        break;
      case "race_finished":
        set({ status: "finished" });
        break;
      case "error":
        set({ error: msg.message });
        break;
      case "joined":
        set((s) => ({
          players: {
            ...s.players,
            [msg.username]: s.players[msg.username] ?? blank(msg.username),
          },
        }));
        break;
      case "left":
        break;
      case "progress":
        set((s) => ({
          players: {
            ...s.players,
            [msg.username]: {
              ...(s.players[msg.username] ?? blank(msg.username)),
              progress: msg.pct,
              wpm: msg.wpm,
              accuracy: msg.accuracy,
            },
          },
        }));
        break;
      case "finish":
        set((s) => ({
          players: {
            ...s.players,
            [msg.username]: {
              ...(s.players[msg.username] ?? blank(msg.username)),
              progress: 1,
              wpm: msg.wpm,
              accuracy: msg.accuracy,
              place: msg.place,
            },
          },
        }));
        break;
    }
  },
}));
