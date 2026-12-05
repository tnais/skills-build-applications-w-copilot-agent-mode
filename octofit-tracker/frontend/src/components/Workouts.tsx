import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';

type Workout = {
  title: string;
  focus?: string;
  minutes?: number;
  difficulty?: string;
  reason: string;
};
type WorkoutResponse = { suggestions: Workout[] };

export default function Workouts() {
  const [suggestions, setSuggestions] = useState<Workout[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Ignore late responses after unmount so navigation cannot update stale component state.
    let active = true;
    const userEmail = 'mona@example.com';
    getJson<WorkoutResponse>(`/api/workouts/suggestions/${encodeURIComponent(userEmail)}`)
      .then((response) => {
        if (active) setSuggestions(response.suggestions);
      })
      .catch((cause: unknown) => {
        if (active) setError(cause instanceof Error ? cause.message : 'Unable to load workout suggestions.');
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
        <h2 className="h4">Workout suggestions</h2>
        <p>Recommend workouts from activity patterns.</p>
        {loading && <p role="status">Loading workout suggestions...</p>}
        {!loading && error && <p role="alert">Unable to load workout suggestions: {error}</p>}
        {!loading && !error && suggestions.length === 0 && <p>No workout suggestions yet.</p>}
        {!loading && !error && suggestions.length > 0 && (
          <ul>
            {suggestions.map((workout) => (
              <li key={workout.title}>
                <strong>{workout.title}</strong>
                {workout.focus && ` (${workout.focus})`}
                {workout.minutes !== undefined && ` - ${workout.minutes} minutes`}
                {workout.difficulty && ` - ${workout.difficulty}`}
                <p>{workout.reason}</p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
