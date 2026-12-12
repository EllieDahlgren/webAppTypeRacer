import { parseApiError } from "../api/errors";
import AppHeader from "../components/AppHeader";
import { useLeaderboard } from "../hooks/useRaces";
import { useAuthStore } from "../store/authStore";

export default function LeaderboardPage() {
  const me = useAuthStore((s) => s.user?.username);
  const leaderboard = useLeaderboard();

  return (
    <main style={{ padding: "2rem" }}>
      <AppHeader />
      <div style={{ maxWidth: 800, margin: "0 auto" }}>
        <h1>Leaderboard</h1>

        {leaderboard.isLoading && <p>Loading leaderboard...</p>}
        {leaderboard.isError && (
          <p role="alert" style={{ color: "#d64545" }}>
            {parseApiError(leaderboard.error).message}
          </p>
        )}
        {leaderboard.data && leaderboard.data.length === 0 && (
          <p>No finished races yet. Go set the first score!</p>
        )}

        {leaderboard.data && leaderboard.data.length > 0 && (
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <caption style={{ textAlign: "left", marginBottom: 8 }}>
              Best WPM per player (top 20)
            </caption>
            <thead>
              <tr style={{ textAlign: "left", borderBottom: "2px solid #ccc" }}>
                <th scope="col">Rank</th>
                <th scope="col">Player</th>
                <th scope="col">Best WPM</th>
                <th scope="col">Races</th>
              </tr>
            </thead>
            <tbody>
              {leaderboard.data.map((entry, i) => (
                <tr
                  key={entry.username}
                  style={{
                    borderBottom: "1px solid #eee",
                    fontWeight: entry.username === me ? "bold" : "normal",
                  }}
                >
                  <td>{i + 1}</td>
                  <td>
                    {entry.username}
                    {entry.username === me ? " (you)" : ""}
                  </td>
                  <td>{entry.best_wpm}</td>
                  <td>{entry.races}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </main>
  );
}
