import { useMemo } from "react";
import { Link, useParams } from "react-router-dom";
import { parseApiError } from "../api/errors";
import AppHeader from "../components/AppHeader";
import PassageDisplay from "../components/PassageDisplay";
import RaceTrack from "../components/RaceTrack";
import TypingInput from "../components/TypingInput";
import { useCountdown } from "../hooks/useCountdown";
import { useRace } from "../hooks/useRaces";
import { useRaceSocket } from "../hooks/useRaceSocket";
import { useTypingGame } from "../hooks/useTypingGame";
import { useAuthStore } from "../store/authStore";
import { useRaceStore } from "../store/raceStore";
import type { Player } from "../types/typing";
import { getWordStatuses } from "../utils/typing";

export default function RacePage() {
  const { id } = useParams();
  const raceId = id !== undefined && /^\d+$/.test(id) ? Number(id) : undefined;
  const race = useRace(raceId);

  if (raceId === undefined) {
    return (
      <main style={{ padding: "2rem" }}>
        <p role="alert">
          That race id is not valid. <Link to="/">Back to lobby</Link>
        </p>
      </main>
    );
  }
  if (race.isLoading)
    return (
      <main style={{ padding: "2rem" }}>
        <p>Loading race...</p>
      </main>
    );
  if (race.isError || !race.data) {
    return (
      <main style={{ padding: "2rem" }}>
        <p role="alert" style={{ color: "#d64545" }}>
          {race.isError ? parseApiError(race.error).message : "Race not found."}{" "}
          <Link to="/">Back to lobby</Link>
        </p>
      </main>
    );
  }

  return (
    <RaceView
      key={race.data.id}
      raceId={race.data.id}
      passage={race.data.passage.text}
      racers={race.data.results.map((r) => r.username)}
    />
  );
}

interface RaceViewProps {
  raceId: number;
  passage: string;
  racers: string[]; // usernames, creator first
}

function RaceView({ raceId, passage, racers }: RaceViewProps) {
  const user = useAuthStore((s) => s.user);
  const myName = user?.username ?? "You";

  const { send } = useRaceSocket(raceId);
  const connection = useRaceStore((s) => s.connection);
  const status = useRaceStore((s) => s.status);
  const startedAt = useRaceStore((s) => s.startedAt);
  const live = useRaceStore((s) => s.players);
  const error = useRaceStore((s) => s.error);

  const countdown = useCountdown(startedAt);
  const { typed, setTyped, states, stats, finished } = useTypingGame(passage);

  const myPlace = live[myName]?.place ?? null;
  const isCreator = racers[0] === myName;
  const canType =
    status === "running" && countdown === 0 && myPlace === null && !finished;

  const handleChange = (value: string) => {
    setTyped(value);
    send({ type: "progress", typed: value });
  };

  const me: Player = {
    id: myName,
    name: myName,
    progress: myPlace !== null ? 1 : stats.progress,
    wpm: live[myName]?.wpm ?? stats.wpm,
  };
  const rivalNames = Array.from(
    new Set([...racers, ...Object.keys(live)]),
  ).filter((n) => n !== myName);
  const rivals: Player[] = rivalNames.map((name) => ({
    id: name,
    name,
    progress: live[name]?.progress ?? 0,
    wpm: live[name]?.wpm ?? 0,
  }));
  const players = [me, ...rivals];

  const words = useMemo(
    () => getWordStatuses(passage, typed),
    [passage, typed],
  );
  const doneWords = words.filter((w) => w.status === "done").length;

  const standings = Object.values(live)
    .filter((p) => p.place !== null)
    .sort((a, b) => (a.place ?? 0) - (b.place ?? 0));

  return (
    <main style={{ padding: "2rem", textAlign: "center" }}>
      <AppHeader />
      <h1>Race #{raceId}</h1>

      {connection === "reconnecting" && (
        <p role="status" style={{ background: "#fff3cd", padding: "0.5rem" }}>
          Connection lost. Reconnecting...
        </p>
      )}
      {error && (
        <p role="alert" style={{ color: "#d64545" }}>
          {error}
        </p>
      )}

      <p>
        Players:{" "}
        {rivalNames.length === 0 ? myName : [myName, ...rivalNames].join(", ")}
      </p>

      {status === "waiting" && (
        <p aria-live="polite">
          {isCreator
            ? "Wait for your opponents to join, then start the race."
            : "Waiting for the host to start the race..."}{" "}
          {isCreator && (
            <button
              onClick={() => send({ type: "start" })}
              disabled={connection !== "open"}
            >
              Start race
            </button>
          )}
        </p>
      )}
      {status === "running" && countdown !== null && countdown > 0 && (
        <p
          aria-live="assertive"
          style={{ fontSize: "2rem", fontWeight: "bold" }}
        >
          Get ready... {countdown}
        </p>
      )}
      {status === "running" && countdown === 0 && myPlace === null && (
        <p aria-live="assertive" style={{ fontWeight: "bold" }}>
          Go!
        </p>
      )}

      <RaceTrack players={players} />
      <PassageDisplay passage={passage} states={states} />
      <TypingInput value={typed} onChange={handleChange} disabled={!canType} />

      <p aria-live="polite">
        WPM: {stats.wpm} | Accuracy: {stats.accuracy}% | Progress:{" "}
        {Math.round(stats.progress * 100)}%
      </p>
      <p>
        Words correct: {doneWords}/{words.length}
      </p>

      {myPlace !== null && <p>You finished in place #{myPlace}!</p>}

      {standings.length > 0 && (
        <section aria-label="Results">
          <h2>{status === "finished" ? "Final results" : "Finished so far"}</h2>
          <ol style={{ display: "inline-block", textAlign: "left" }}>
            {standings.map((p) => (
              <li key={p.username}>
                {p.username}: {p.wpm} WPM, {p.accuracy}% accuracy
              </li>
            ))}
          </ol>
        </section>
      )}

      {status === "finished" && (
        <p>
          <Link to="/">Back to lobby</Link>
        </p>
      )}
    </main>
  );
}
