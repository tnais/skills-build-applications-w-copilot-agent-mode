import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';

type Entry = { teamName: string; totalPoints: number; rank: number };
type LeaderboardResponse = { leaderboard: Entry[] };

export default function Leaderboard() {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Ignore late responses after unmount so navigation cannot update stale component state.
    let active = true;
    getJson<LeaderboardResponse>('/api/leaderboard')
      .then((response) => {
        if (active) setEntries(response.leaderboard);
      })
      .catch((cause: unknown) => {
        if (active) setError(cause instanceof Error ? cause.message : 'Unable to load leaderboard.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="card h-100">
      <div className="card-body">
        <h2 className="h4">Leaderboard</h2>
        <p>Compare team point totals.</p>
        {loading && <p role="status">Loading leaderboard...</p>}
        {!loading && error && <p role="alert">Unable to load leaderboard: {error}</p>}
        {!loading && !error && entries.length === 0 && <p>No leaderboard rankings yet.</p>}
        {!loading && !error && entries.length > 0 && (
          <ol>
            {entries.map((entry) => (
              <li key={entry.teamName}>
                {entry.teamName}: {entry.totalPoints} points (rank {entry.rank})
              </li>
            ))}
          </ol>
        )}
      </div>
    </section>
  );
}
