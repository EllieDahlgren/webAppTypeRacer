import { api } from "./client";
import type {
  CreateRacePayload,
  LeaderboardEntry,
  Paginated,
  Passage,
  Race,
} from "../types/api";

export async function fetchPassages(): Promise<Paginated<Passage>> {
  const { data } = await api.get<Paginated<Passage>>("/passages/");
  return data;
}

export async function fetchRaces(): Promise<Paginated<Race>> {
  const { data } = await api.get<Paginated<Race>>("/races/");
  return data;
}

export async function fetchRace(id: number): Promise<Race> {
  const { data } = await api.get<Race>(`/races/${id}/`);
  return data;
}

export async function createRace(
  payload: CreateRacePayload = {},
): Promise<Race> {
  const { data } = await api.post<Race>("/races/", payload);
  return data;
}

export async function joinRace(id: number): Promise<Race> {
  const { data } = await api.post<Race>(`/races/${id}/join/`);
  return data;
}

export async function fetchLeaderboard(): Promise<Paginated<LeaderboardEntry>> {
  const { data } = await api.get<Paginated<LeaderboardEntry>>("/leaderboard/");
  return data;
}

export async function fetchWsTicket(): Promise<string> {
  const { data } = await api.post<{ ticket: string }>("/ws-ticket/");
  return data.ticket;
}
