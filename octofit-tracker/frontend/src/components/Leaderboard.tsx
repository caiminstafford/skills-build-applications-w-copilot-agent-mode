import { CapabilityCard } from './CapabilityCard.js';
import { useApiData } from '../hooks/useApiData.js';

type Ranking = { teamName: string; totalPoints: number; rank: number };

export default function Leaderboard() {
  const state = useApiData<{ leaderboard: Ranking[] }>('/api/leaderboard');

  return (
    <CapabilityCard title="Leaderboard" description="Compare team point totals.">
      {state.status === 'loading' ? <p role="status">Loading leaderboard...</p>
        : state.status === 'error' ? <p role="alert">Unable to load leaderboard: {state.message}</p>
          : state.data.leaderboard.length === 0 ? <p>No leaderboard rankings yet.</p>
            : <ol>{state.data.leaderboard.map(({ teamName, totalPoints, rank }) => (
              <li key={`${rank}-${teamName}`}>{rank}. {teamName}: {totalPoints} points</li>
            ))}</ol>}
    </CapabilityCard>
  );
}
