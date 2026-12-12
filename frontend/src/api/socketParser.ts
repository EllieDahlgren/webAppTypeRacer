import type { RaceStatus } from "../types/api";
import type { ServerMessage } from "../types/socket";

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null;
const isStr = (v: unknown): v is string => typeof v === "string";
const isNum = (v: unknown): v is number => typeof v === "number";
const isBool = (v: unknown): v is boolean => typeof v === "boolean";
const isStatus = (v: unknown): v is RaceStatus =>
  v === "waiting" || v === "running" || v === "finished";

function parseJson(raw: string): unknown {
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function parseServerMessage(raw: string): ServerMessage | null {
  const data = parseJson(raw);
  if (!isRecord(data)) return null;

  switch (data.type) {
    case "welcome": {
      const { status, passage_length, started_at } = data;
      if (
        isStatus(status) &&
        isNum(passage_length) &&
        (started_at === null || isStr(started_at))
      ) {
        return { type: "welcome", status, passage_length, started_at };
      }
      return null;
    }
    case "joined":
    case "left": {
      const { user_id, username } = data;
      if (isNum(user_id) && isStr(username))
        return { type: data.type, user_id, username };
      return null;
    }
    case "start": {
      const { started_at, countdown } = data;
      if (isStr(started_at) && isNum(countdown))
        return { type: "start", started_at, countdown };
      return null;
    }
    case "progress": {
      const { user_id, username, pos, pct, wpm, accuracy, finished } = data;
      if (
        isNum(user_id) &&
        isStr(username) &&
        isNum(pos) &&
        isNum(pct) &&
        isNum(wpm) &&
        isNum(accuracy) &&
        isBool(finished)
      ) {
        return {
          type: "progress",
          user_id,
          username,
          pos,
          pct,
          wpm,
          accuracy,
          finished,
        };
      }
      return null;
    }
    case "finish": {
      const { user_id, username, wpm, accuracy, place } = data;
      if (
        isNum(user_id) &&
        isStr(username) &&
        isNum(wpm) &&
        isNum(accuracy) &&
        isNum(place)
      ) {
        return { type: "finish", user_id, username, wpm, accuracy, place };
      }
      return null;
    }
    case "race_finished":
      return { type: "race_finished" };
    case "error": {
      const { code, message } = data;
      if (isStr(code) && isStr(message))
        return { type: "error", code, message };
      return null;
    }
    default:
      return null;
  }
}
