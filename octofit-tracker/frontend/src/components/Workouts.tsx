import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type Workout = { _id?: string; title: string; reason?: string };

export default function Workouts() {
  const userEmail = 'mona@example.com';
  const [suggestions, setSuggestions] = useState<Workout[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    getJson<{ suggestions: Workout[] }>(
      `/api/workouts/suggestions/${encodeURIComponent(userEmail)}`,
    )
      .then(({ suggestions: result }) => {
        if (active) setSuggestions(result);
      })
      .catch((cause: unknown) => {
        if (active) setError(cause instanceof Error ? cause.message : 'The request failed.');
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <CapabilityCard title="Workout suggestions" description="Recommend workouts from activity patterns.">
      {error ? <p role="alert">Unable to load workout suggestions: {error}</p>
        : suggestions === null ? <p role="status">Loading workout suggestions...</p>
          : suggestions.length === 0 ? <p>No workout suggestions yet.</p>
            : <ul>{suggestions.map((workout, index) => (
              <li key={workout._id ?? index}>
                {workout.title}{workout.reason ? ` — ${workout.reason}` : ''}
              </li>
            ))}</ul>}
    </CapabilityCard>
  );
}
