import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type Team = { _id?: string; name: string; mascot?: string; members?: string[] };

export default function Teams() {
  const [teams, setTeams] = useState<Team[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    getJson<{ teams: Team[] }>('/api/teams')
      .then(({ teams: result }) => {
        if (active) setTeams(result);
      })
      .catch((cause: unknown) => {
        if (active) setError(cause instanceof Error ? cause.message : 'The request failed.');
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <CapabilityCard title="Teams" description="Manage teams and members.">
      {error ? <p role="alert">Unable to load teams: {error}</p>
        : teams === null ? <p role="status">Loading teams...</p>
          : teams.length === 0 ? <p>No teams yet.</p>
            : <ul>{teams.map((team, index) => (
              <li key={team._id ?? index}>
                {team.name}{team.mascot ? ` (${team.mascot})` : ''}
                {team.members ? ` — ${team.members.length} members` : ''}
              </li>
            ))}</ul>}
    </CapabilityCard>
  );
}
