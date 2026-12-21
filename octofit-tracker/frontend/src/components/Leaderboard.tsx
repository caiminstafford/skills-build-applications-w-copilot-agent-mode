import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type Ranking = { teamName: string; totalPoints: number; rank: number };

export default function Leaderboard() {
  const [leaderboard, setLeaderboard] = useState<Ranking[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    getJson<{ leaderboard: Ranking[] }>('/api/leaderboard')
      .then(({ leaderboard: result }) => {
        if (active) setLeaderboard(result);
      })
      .catch((cause: unknown) => {
        if (active) setError(cause instanceof Error ? cause.message : 'The request failed.');
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <CapabilityCard title="Leaderboard" description="Compare team point totals.">
      {error ? <p role="alert">Unable to load leaderboard: {error}</p>
        : leaderboard === null ? <p role="status">Loading leaderboard...</p>
          : leaderboard.length === 0 ? <p>No leaderboard rankings yet.</p>
            : <ol>{leaderboard.map(({ teamName, totalPoints, rank }) => (
              <li key={`${rank}-${teamName}`}>{rank}. {teamName}: {totalPoints} points</li>
            ))}</ol>}
    </CapabilityCard>
  );
}
