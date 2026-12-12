import { useNavigate } from "react-router-dom";
import { parseApiError } from "../api/errors";
import AppHeader from "../components/AppHeader";
import { useCreateRace, useJoinRace, useRaces } from "../hooks/useRaces";

export default function LobbyPage() {
  const navigate = useNavigate();
  const races = useRaces();
  const createRace = useCreateRace();
  const joinRace = useJoinRace();

  const handleCreate = () => {
    createRace.mutate(undefined, {
      onSuccess: (race) => navigate(`/race/${race.id}`),
    });
  };

  const handleJoin = (id: number) => {
    joinRace.mutate(id, {
      onSuccess: (race) => navigate(`/race/${race.id}`),
    });
  };

  const actionError = createRace.error ?? joinRace.error;

  return (
    <main style={{ padding: "2rem" }}>
      <AppHeader />
      <div style={{ maxWidth: 800, margin: "0 auto" }}>
        <h1>Lobby</h1>

        <button onClick={handleCreate} disabled={createRace.isPending}>
          {createRace.isPending ? "Creating..." : "Create race"}
        </button>

        {actionError && (
          <p role="alert" style={{ color: "#d64545" }}>
            {parseApiError(actionError).message}
          </p>
        )}

        <h2>Open races</h2>
        {races.isLoading && <p>Loading races...</p>}
        {races.isError && (
          <p role="alert" style={{ color: "#d64545" }}>
            {parseApiError(races.error).message}
          </p>
        )}
        {races.data && races.data.length === 0 && (
          <p>No open races. Create one to get started.</p>
        )}
        <ul style={{ listStyle: "none", padding: 0 }}>
          {races.data?.map((race) => (
            <li
              key={race.id}
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "0.75rem",
                marginBottom: 8,
                border: "1px solid #ccc",
                borderRadius: 6,
              }}
            >
              <span>
                Race #{race.id} · {race.results.length} player
                {race.results.length === 1 ? "" : "s"} (
                {race.results.map((r) => r.username).join(", ")})
              </span>
              <button
                onClick={() => handleJoin(race.id)}
                disabled={joinRace.isPending}
              >
                Join
              </button>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
