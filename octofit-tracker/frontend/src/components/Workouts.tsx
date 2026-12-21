import { CapabilityCard } from './CapabilityCard.js';
import { useApiData } from '../hooks/useApiData.js';

type Workout = { _id?: string; title: string; reason?: string };

export default function Workouts() {
  const userEmail = 'mona@example.com';
  const state = useApiData<{ suggestions: Workout[] }>(
    `/api/workouts/suggestions/${encodeURIComponent(userEmail)}`,
  );

  return (
    <CapabilityCard title="Workout suggestions" description="Recommend workouts from activity patterns.">
      {state.status === 'loading' ? <p role="status">Loading workout suggestions...</p>
        : state.status === 'error' ? <p role="alert">Unable to load workout suggestions: {state.message}</p>
          : state.data.suggestions.length === 0 ? <p>No workout suggestions yet.</p>
            : <ul>{state.data.suggestions.map((workout, index) => (
              <li key={workout._id ?? index}>
                {workout.title}{workout.reason ? ` — ${workout.reason}` : ''}
              </li>
            ))}</ul>}
    </CapabilityCard>
  );
}
