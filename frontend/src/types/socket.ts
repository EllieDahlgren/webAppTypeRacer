import type { RaceStatus } from "./api";

// Everything the server can send, as a discriminated union.
// Checking `msg.type` tells TypeScript exactly which fields exist.
export type ServerMessage =
  | {
      type: "welcome";
      status: RaceStatus;
      passage_length: number;
      started_at: string | null;
    }
  | { type: "joined"; user_id: number; username: string }
  | { type: "left"; user_id: number; username: string }
  | { type: "start"; started_at: string; countdown: number }
  | {
      type: "progress";
      user_id: number;
      username: string;
      pos: number;
      pct: number;
      wpm: number;
      accuracy: number;
      finished: boolean;
    }
  | {
      type: "finish";
      user_id: number;
      username: string;
      wpm: number;
      accuracy: number;
      place: number;
    }
  | { type: "race_finished" }
  | { type: "error"; code: string; message: string };

export type ClientMessage =
  { type: "start" } | { type: "progress"; typed: string };
