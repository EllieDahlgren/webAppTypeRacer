import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createRace,
  fetchLeaderboard,
  fetchRace,
  fetchRaces,
  joinRace,
} from "../api/races";
import type { Race } from "../types/api";

export const queryKeys = {
  races: ["races"] as const,
  race: (id: number) => ["races", id] as const,
  leaderboard: ["leaderboard"] as const,
};

export function useRaces() {
  return useQuery({
    queryKey: queryKeys.races,
    queryFn: fetchRaces,
    select: (page) => page.results.filter((r) => r.status === "waiting"),
    refetchInterval: 5000, // keeps the lobby list fresh until we add WebSockets
  });
}

export function useRace(id: number | undefined) {
  return useQuery({
    queryKey: queryKeys.race(id ?? 0),
    queryFn: () => fetchRace(id as number),
    enabled: id !== undefined,
    // While waiting, poll so you see new players join
    refetchInterval: (query) =>
      query.state.data?.status === "waiting" ? 2000 : false,
  });
}

export function useCreateRace() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => createRace(),
    onSuccess: (race: Race) => {
      queryClient.setQueryData(queryKeys.race(race.id), race);
      void queryClient.invalidateQueries({ queryKey: queryKeys.races });
    },
  });
}

export function useJoinRace() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => joinRace(id),
    onSuccess: (race: Race) => {
      queryClient.setQueryData(queryKeys.race(race.id), race);
      void queryClient.invalidateQueries({ queryKey: queryKeys.races });
    },
  });
}

export function useLeaderboard() {
  return useQuery({
    queryKey: queryKeys.leaderboard,
    queryFn: fetchLeaderboard,
    select: (page) => page.results,
  });
}
